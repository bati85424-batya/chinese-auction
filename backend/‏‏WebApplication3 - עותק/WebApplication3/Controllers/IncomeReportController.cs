using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication3.DataContext;

namespace WebApplication3.Controllers
{
    [ApiController]
    [Route("api/reports")]
    public class IncomeReportController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IncomeReportController(AppDbContext context) => _context = context;

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            // חישוב פשוט: כמה כסף נכנס מכל מתנה
            var data = await _context.GiftOrders
                .Select(x => new {
                    GiftName = x.Gift.Name,
                    Price = x.Gift.Price
                })
                .ToListAsync();

            return Ok(data);
        }
    }
}