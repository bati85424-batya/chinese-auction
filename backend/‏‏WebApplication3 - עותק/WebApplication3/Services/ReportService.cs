using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Reflection.Metadata;
using WebApplication3.Models;

namespace WebApplication3.Services
{
    public class ReportService
    {
        public byte[] GenerateIncomeReport(List<Order> orders)
        {
            return QuestPDF.Fluent.Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Header().Text("דוח מכירות שנתי").FontSize(20).SemiBold().FontColor(Colors.Blue.Medium);
                    page.Content().Table(table =>
                    {
                        table.ColumnsDefinition(columns => {
                            columns.RelativeColumn();
                            columns.RelativeColumn();
                        });
                        table.Header(header => {
                            header.Cell().Text("תאריך");
                            header.Cell().Text("סכום");
                        });
                        foreach (var order in orders)
                        {
                            table.Cell().Text(order.OrderDate.ToShortDateString());
                            table.Cell().Text("100$"); // דוגמה
                        }
                    });
                });
            }).GeneratePdf();
        }
    }
}