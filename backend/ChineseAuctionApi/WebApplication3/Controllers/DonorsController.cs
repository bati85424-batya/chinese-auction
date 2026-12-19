using Microsoft.AspNetCore.Mvc;
using WebApplication3.DTOs;
using WebApplication3.Services;
using Microsoft.AspNetCore.Authorization;
using System.Threading.Tasks;

namespace WebApplication3.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    // מאפשר גישה רק למשתמשים עם תפקיד manager כפי שמוגדר בטוקן
    [Authorize(Roles = "manager")]
    public class DonorsController : ControllerBase
    {
        private readonly IDonorService _service;

        public DonorsController(IDonorService service)
        {
            _service = service;
        }

        // שליפת כל התורמים
        [HttpGet]
        public async Task<ActionResult> GetAll()
        {
            var donors = await _service.GetAllAsync();
            return Ok(donors);
        }

        // סינון תורמים
        [HttpGet("filter")]
        public async Task<ActionResult> Filter(string? name, string? email, string? giftName)
        {
            var donors = await _service.FilterAsync(name, email, giftName);
            return Ok(donors);
        }

        // הוספת תורם חדש - כאן הוספנו [FromBody] כדי שהנתונים מאנגולר ייקלטו
        [HttpPost]
        public async Task<ActionResult> Post([FromBody] DonorDto dto)
        {
            if (dto == null) return BadRequest("נתוני תורם לא תקינים");

            var result = await _service.AddAsync(dto);
            return Ok(result);
        }

        // עדכון תורם קיים
        [HttpPut("{id}")]
        public async Task<ActionResult> Put(int id, [FromBody] DonorDto dto)
        {
            var success = await _service.UpdateAsync(id, dto);
            return success ? NoContent() : NotFound();
        }

        // מחיקת תורם
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var success = await _service.DeleteAsync(id);
            return success ? NoContent() : NotFound();
        }
    }
}