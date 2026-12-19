namespace WebApplication3.DTOs
{
    public class GiftDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Category { get; set; }
        public double Price { get; set; }
        public int DonorId { get; set; }
        public string? ImageUrl { get; set; }
        public int BuyersCount { get; set; }
        public string? WinnerName { get; set; }
        public bool IsDrawn { get; set; }
    }
}