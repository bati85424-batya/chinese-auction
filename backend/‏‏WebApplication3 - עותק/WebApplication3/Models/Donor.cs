using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace WebApplication3.Models
{
    public class Donor
    {
        [Key] // מגדיר את השדה כמפתח ראשי
        public int Id { get; set; }

        [Required(ErrorMessage = "שם התורם הוא שדה חובה")] // שדה חובה
        [StringLength(50, MinimumLength = 2, ErrorMessage = "השם חייב להיות בין 2 ל-50 תווים")]
        public string Name { get; set; }

        [Required(ErrorMessage = "כתובת מייל היא שדה חובה")]
        
        [EmailAddress(ErrorMessage = "כתובת המייל אינה תקינה")] 
        public string Email { get; set; }

        public virtual ICollection<Gift> Gift { get; set; } = new List<Gift>();

    }
}