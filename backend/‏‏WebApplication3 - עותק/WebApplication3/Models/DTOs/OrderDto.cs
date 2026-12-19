using WebApplication3.Models;

namespace WebApplication3.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        public int CustomerId { get; set; }
        public string? CustomerName { get; set; }
        public List<int> GiftIds { get; set; } = new List<int>();
        public DateTime OrderDate { get; set; }
        public OrderStatus Status { get; set; }

    }
}