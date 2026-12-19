using AutoMapper;
using WebApplication3.DTOs;
using WebApplication3.Models; // וודאי שהאותיות תואמות לשם התיקייה אצלך
using WebApplication3.Repositories;
using WebApplication3.DataContext;
using WebApplication3.Interfaces; // וודאי שיש לך Namespace כזה ל-IAuthService

namespace WebApplication3.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly ICustomerRepository _repo;
        private readonly AppDbContext _context; // הוספנו גישה ל-DB כדי לשמור לטבלת Users
        private readonly IMapper _mapper;
        private readonly IAuthService _authService; // הוספנו שירות הצפנה

        // הזרקת התלויות החדשות בקונסטרקטור
        public CustomerService(ICustomerRepository repo, IMapper mapper, AppDbContext context, IAuthService authService)
        {
            _repo = repo;
            _mapper = mapper;
            _context = context;
            _authService = authService;
        }

        public async Task<IEnumerable<CustomerDto>> GetAllAsync()
        {
            var customers = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<CustomerDto>>(customers);
        }

        public async Task<CustomerDto?> GetByIdAsync(int id)
        {
            var customer = await _repo.GetByIdAsync(id);
            return _mapper.Map<CustomerDto>(customer);
        }

        // --- הפונקציה הקריטית שתוקנה ---
        public async Task<CustomerDto> AddAsync(CustomerDto dto)
        {
            // בדיקה אם המייל כבר קיים במערכת (למנוע כפילות)
            if (_context.Users.Any(u => u.Email == dto.Email))
            {
                throw new Exception("כתובת המייל כבר קיימת במערכת");
            }

            // שימוש בטרנזקציה כדי לוודא ששתי הטבלאות מתעדכנות יחד
            using var transaction = _context.Database.BeginTransaction();
            try
            {
                // 1. יצירת הלקוח בטבלת Customers
                var customer = _mapper.Map<Customer>(dto);
                await _repo.AddAsync(customer);
                await _repo.SaveChangesAsync(); // שומרים כדי לקבל את ה-ID החדש

                // 2. יצירת המשתמש בטבלת Users (כדי שיוכל לעשות Login)
                var newUser = new User
                {
                    FullName = dto.FirstName + " " + dto.LastName,
                    Email = dto.Email,
                    PasswordHash = _authService.HashPassword(dto.Password), // הצפנת הסיסמה
                    Role = "client" // הגדרת התפקיד כלקוח
                };

                _context.Users.Add(newUser);
                await _context.SaveChangesAsync();

                // אם הכל עבר בשלום - מאשרים את השינויים
                await transaction.CommitAsync();

                dto.Id = customer.Id;
                return dto;
            }
            catch (Exception)
            {
                // אם הייתה שגיאה, מבטלים את כל הפעולות
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<bool> UpdateAsync(int id, CustomerDto dto)
        {
            var customer = await _repo.GetByIdAsync(id);
            if (customer == null) return false;

            _mapper.Map(dto, customer);
            _repo.Update(customer);
            await _repo.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var customer = await _repo.GetByIdAsync(id);
            if (customer == null) return false;

            _repo.Delete(customer);
            await _repo.SaveChangesAsync();
            return true;
        }
    }
}