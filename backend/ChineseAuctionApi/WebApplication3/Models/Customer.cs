using System.ComponentModel.DataAnnotations;

namespace WebApplication3.Models
{
    public class Customer
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "חובה להזין שם פרטי")]
        public string FirstName { get; set; }

        [Required(ErrorMessage = "חובה להזין שם משפחה")]
        public string LastName { get; set; }

        [Required(ErrorMessage = "חובה להזין מספר טלפון")]
        [Phone]
        public string Phone { get; set; }

        [EmailAddress]
        public string? Email { get; set; }

        // הערות נוספות (למשל: "נא להתקשר רק בערב")
        public string? Remarks { get; set; }

        // הקשר להזמנות של הלקוח
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}