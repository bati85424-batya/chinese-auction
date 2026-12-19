using WebApplication3.DTOs;

namespace WebApplication3.Services
{
    public interface IOrderService
    {
        Task<List<OrderDto>> GetAllAsync();
        Task<OrderDto> CreateAsync(OrderDto dto);
        Task<bool> ConfirmOrderAsync(int id);
        Task<bool> DeleteAsync(int id);
        Task<OrderDto> GetByIdAsync(int id);
    }
}
