using System.ComponentModel.DataAnnotations;
using WebApplication3.Models;

namespace WebApplication3.Models
{
    public class Winner
    {
        [Key]
        public int Id { get; set; }

        public int GiftId { get; set; }
        public virtual Gift Gift { get; set; }

        public int CustomerId { get; set; }
        public virtual Customer Customer { get; set; }

        public DateTime DrawDate { get; set; }
    }
}