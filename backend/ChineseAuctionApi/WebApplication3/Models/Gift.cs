using System.ComponentModel.DataAnnotations;

namespace WebApplication3.Models
{
    public class Gift
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "חובה להזין שם מתנה")]
        [StringLength(50, ErrorMessage = "שם מתנה עד 50 תווים")]
        public string Name { get; set; }

        [Required(ErrorMessage = "חובה לבחור קטגוריה")]
        [StringLength(30)]
        public string Category { get; set; }

        [Required]
        [Range(1, 10000, ErrorMessage = "מחיר חייב להיות בין 1 ל־10000")]
        public double Price { get; set; }
        public string? ImageUrl { get; set; }

        // Foreign Key - מפתח זר המקשר לתורם
        // שים לב לסיומת d קטנה כדי שתתאים ל-DbContext שלך
        public int DonorId { get; set; }

        // Navigation Property - מאפשר גישה לפרטי התורם
        // הוספתי virtual כדי לתמוך בטעינה חכמה (Lazy Loading)
        public virtual Donor Donor { get; set; }
    }
}