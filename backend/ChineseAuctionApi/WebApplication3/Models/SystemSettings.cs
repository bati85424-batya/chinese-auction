using System.ComponentModel.DataAnnotations;

namespace WebApplication3.Models
{
    public class SystemSettings
    {
        [Key]
        public int Id { get; set; }

        // האם המכירה סגורה עכשיו?
        public bool IsLockedForDrawing { get; set; }

        // תאריך סיום המכירה
        public DateTime EndDate { get; set; }
    }
}