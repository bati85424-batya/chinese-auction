using System.ComponentModel.DataAnnotations;

namespace WebApplication3.DTOs
{
    public class DonorDto
    {
        // אנחנו לא צריכים ID כאן, כי ה-ID מגיע מה-URL בעדכון, או נוצר אוטומטית ביצירה

        [Required(ErrorMessage = "שם התורם הוא שדה חובה")]
        public string Name { get; set; }

        [Required(ErrorMessage = "אימייל הוא שדה חובה")]
        [EmailAddress(ErrorMessage = "כתובת האימייל אינה תקינה")]
        public string Email { get; set; }
        public int Id { get; internal set; }

        // שימי לב: אין כאן רשימת מתנות! זה בדיוק מה שהופך את זה לקל ונקי.
    }
}
