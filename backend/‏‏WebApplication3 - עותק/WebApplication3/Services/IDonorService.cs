using WebApplication3.DTOs;
namespace WebApplication3.Services
{
    public interface IDonorService
    {
        Task<IEnumerable<DonorDto>> GetAllAsync();
        Task<DonorDto?> GetByIdAsync(int id);
        Task<DonorDto> AddAsync(DonorDto dto);
        Task<bool> UpdateAsync(int id, DonorDto dto);
        Task<bool> DeleteAsync(int id);

        Task<List<DonorDto>> FilterAsync(string? name, string? email, string? giftName);

    }
}