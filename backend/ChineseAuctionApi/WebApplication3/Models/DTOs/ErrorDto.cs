namespace WebApplication3.DTOs
{
    public class ErrorDto
    {
        public string Message { get; set; }    // מה קרה?
        public string ErrorCode { get; set; }  // קוד שגיאה (למשל 400)
        public DateTime Time { get; set; }     // מתי זה קרה?
    }
}