using Microsoft.AspNetCore.Mvc;
using WebApplication3.DTOs;
using WebApplication3.Services;
using Microsoft.AspNetCore.Authorization;
using WebApplication3.DataContext;
using WebApplication3.Models;
using Microsoft.AspNetCore.Hosting;

namespace WebApplication3.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class GiftsController : ControllerBase
    {
        private readonly IGiftService _giftService;
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _environment;

        public GiftsController(IGiftService giftService, AppDbContext context, IWebHostEnvironment environment)
        {
            _giftService = giftService;
            _context = context;
            _environment = environment;
        }

        [HttpGet]
        public async Task<ActionResult<List<GiftDto>>> GetAll([FromQuery] string? sortBy)
        {
            var gifts = await _giftService.GetAllGiftsAsync(sortBy);
            return Ok(gifts);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<GiftDto>> GetById(int id)
        {
            var gift = await _giftService.GetGiftByIdAsync(id);
            if (gift == null) return NotFound();
            return Ok(gift);
        }
        [Authorize(Roles = "manager")]
        [HttpPost]
        public async Task<ActionResult<GiftDto>> Create(GiftDto giftDto)
        {
            var createdGift = await _giftService.AddGiftAsync(giftDto);
            return CreatedAtAction(nameof(GetById), new { id = createdGift.Id }, createdGift);
        }
        [Authorize(Roles = "manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, GiftDto giftDto)
        {
            var result = await _giftService.UpdateGiftAsync(id, giftDto);
            if (!result) return NotFound();
            return NoContent();
        }
        [Authorize(Roles = "manager")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            // בדיקה: האם יש הזמנה לכל GiftId במצב Purchased
            if (_context.Orders.Any(o => o.SelectedGifts.Any(sg => sg.GiftId == id)
                                         && o.Status == OrderStatus.Purchased))
            {
                return BadRequest("לא ניתן למחוק מתנה לאחר שבוצעה רכישה");
            }

            var result = await _giftService.DeleteGiftAsync(id);
            if (!result) return NotFound();

            return NoContent();
        }
        [Authorize(Roles = "manager")]
        [HttpPost("upload-image")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(5 * 1024 * 1024)]
        public async Task<IActionResult> UploadImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("לא נבחר קובץ.");

            var allowedExtensions = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                ".jpg", ".jpeg", ".png", ".webp", ".gif"
            };

            var extension = Path.GetExtension(file.FileName);
            if (!allowedExtensions.Contains(extension))
                return BadRequest("ניתן להעלות רק תמונות JPG, PNG, WEBP או GIF.");

            var imagesDirectory = Path.Combine(_environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"), "images");
            Directory.CreateDirectory(imagesDirectory);

            var fileName = $"{Guid.NewGuid():N}{extension.ToLowerInvariant()}";
            var filePath = Path.Combine(imagesDirectory, fileName);

            await using var stream = System.IO.File.Create(filePath);
            await file.CopyToAsync(stream);

            var imageUrl = $"{Request.Scheme}://{Request.Host}/images/{fileName}";
            return Ok(new { imageUrl });
        }
    }
}
