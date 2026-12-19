using WebApplication3.DTOs;

namespace WebApplication3.Services
{
    public interface IWinnerService
    {
        Task<WinnerDto?> DrawWinnerAsync(int giftId);
        Task<List<WinnerDto>> GetAllWinnersAsync();
    }
}
