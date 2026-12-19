using System.Net.Mail;
using System.Net;

namespace WebApplication3.Services
{
    public class EmailSender
    {
        public void SendOrderConfirmation(string email, int orderId)
        {
            // שליחה ב-Task נפרד כדי לא לתקוע את ה-API (סעיף 6)
            Task.Run(async () =>
            {
                try
                {
                    var client = new SmtpClient("smtp.mailtrap.io", 2525)
                    {
                        Credentials = new NetworkCredential("user", "pass"),
                        EnableSsl = true
                    };
                    await client.SendMailAsync("system@charity.com", email, "אישור הזמנה", $"הזמנה {orderId} נקלטה!");
                }
                catch { /* לוג שגיאה */ }
            });
        }
    }
}