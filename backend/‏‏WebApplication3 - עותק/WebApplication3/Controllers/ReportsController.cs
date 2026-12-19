using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebApplication3.DataContext;
using WebApplication3.Services;
using WebApplication3.Models;

namespace WebApplication3.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "manager")] // הגנה: רק מנהל יכול לגשת לדוחות [cite: 11-13]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly ReportService _reportService; // הזרקת השירות שיוצר את ה-PDF

        public ReportsController(AppDbContext context, ReportService reportService)
        {
            _context = context;
            _reportService = reportService;
        }

        // 1. דוח סך הכנסות (JSON) - לתצוגה מהירה במסך
        [HttpGet("total-income")]
        public IActionResult GetTotalIncome()
        {
            // חישוב סך ההכנסות מהזמנות שנרכשו בלבד
            var totalIncome = _context.Orders
                .Where(o => o.Status == OrderStatus.Purchased)
                .SelectMany(o => o.SelectedGifts)
                .Sum(g => g.Gift.Price); // הנחה: מחיר הכרטיס הוא מחיר המתנה, או שתשני לחישוב לפי מחיר כרטיס קבוע

            return Ok(new { TotalIncome = totalIncome });
        }

        // 2. הורדת דוח הכנסות כקובץ PDF
        [HttpGet("download-income-pdf")]
        public async Task<IActionResult> DownloadIncomeReport()
        {
            // שליפת הנתונים מה-DB כולל פרטי הלקוח והמתנות
            var orders = await _context.Orders
                .Include(o => o.Customer)
                .Include(o => o.SelectedGifts)
                .ThenInclude(sg => sg.Gift)
                .Where(o => o.Status == OrderStatus.Purchased)
                .ToListAsync();

            if (!orders.Any())
            {
                return NotFound("לא נמצאו נתונים להפקת הדוח");
            }

            // יצירת קובץ ה-PDF בזיכרון (באמצעות ה-Service)
            var pdfFile = _reportService.GenerateIncomeReport(orders);

            // החזרת הקובץ לדפדפן להורדה
            return File(pdfFile, "application/pdf", "IncomeReport.pdf");
        }
    }
}