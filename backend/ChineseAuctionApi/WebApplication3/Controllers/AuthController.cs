using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using WebApplication3.DataContext;
using WebApplication3.Interfaces;
using WebApplication3.Models;
using WebApplication3.DTOs;
using Microsoft.Extensions.Configuration;

namespace WebApplication3.Controllers
{
    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IAuthService _authService;

        public AuthController(AppDbContext context, IConfiguration configuration, IAuthService authService)
        {
            _context = context;
            _configuration = configuration;
            _authService = authService;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            var user = _context.Users.FirstOrDefault(u => u.Email == request.Email);

            if (user == null || !_authService.VerifyPassword(request.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "שם משתמש או סיסמה שגויים" });
            }

            var secretKey = _configuration["Security:MySecretKey"];
            if (string.IsNullOrEmpty(secretKey))
            {
                throw new Exception("JWT Secret Key is missing in configuration!");
            }

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.Name, user.FullName ?? ""),
                new Claim(ClaimTypes.Role, user.Role ?? "User"),
                new Claim(ClaimTypes.Email, user.Email ?? ""),
                new Claim("UserId", user.Id.ToString())
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: null,
                audience: null,
                claims: claims,
                expires: DateTime.Now.AddHours(2),
                signingCredentials: creds
            );

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token),
                role = user.Role,
                userName = user.FullName
            });
        }

        // מתודת הרשמה חדשה
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] CustomerDto request)
        {
            // בדיקה אם המשתמש כבר קיים
            if (_context.Users.Any(u => u.Email == request.Email))
            {
                return BadRequest("אימייל זה כבר רשום במערכת.");
            }

            // 1. יצירת לקוח בטבלת Customers
            var newCustomer = new Customer
            {
                FirstName = request.FirstName,
                LastName = request.LastName,
                Phone = request.Phone,
                Email = request.Email
            };

            // 2. יצירת משתמש בטבלת Users לצורך התחברות
            var newUser = new User
            {
                Email = request.Email,
                FullName = $"{request.FirstName} {request.LastName}",
                PasswordHash = _authService.HashPassword(request.Password), // חובה להשתמש ב-Hash
                Role = "User" // תפקיד ברירת מחדל ללקוח
            };

            _context.Customers.Add(newCustomer);
            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            return Ok(new { message = "ההרשמה בוצעה בהצלחה" });
        }
    }
}