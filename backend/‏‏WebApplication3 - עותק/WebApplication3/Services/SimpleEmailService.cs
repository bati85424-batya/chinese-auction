namespace WebApplication3.Services
{
    public class SimpleEmailService : ISimpleEmailService
    {
        public void SendEmail(string to, string subject, string body)
        {
            Task.Run(() =>
            {
                try
                {
                    Console.WriteLine($"Mail to: {to}, Subject: {subject}, Body: {body}");
                }
                catch
                {
                    // טיפול בשגיאה
                }
            });
        }
    }
}
