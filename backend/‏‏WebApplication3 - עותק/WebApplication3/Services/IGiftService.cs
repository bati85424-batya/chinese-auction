using WebApplication3.DTOs;

namespace WebApplication3.Services
{
    public interface IGiftService
    {
        Task<List<GiftDto>> GetAllGiftsAsync(string? sortBy);
        Task<List<GiftDto>> SearchAsync(string? giftName, string? donorName, int? buyersCount);
        Task<GiftDto?> GetGiftByIdAsync(int id);
        Task<GiftDto> AddGiftAsync(GiftDto giftDto);
        Task<bool> UpdateGiftAsync(int id, GiftDto giftDto);
        Task<bool> DeleteGiftAsync(int id);
    }
}
