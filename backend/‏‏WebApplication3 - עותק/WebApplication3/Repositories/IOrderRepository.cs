using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public interface IOrderRepository
    {
        IQueryable<Order> GetQueryable();
        Task AddAsync(Order order);
        void Delete(Order order);
        Task<Order?> GetByIdAsync(int id);
        Task SaveChangesAsync();
    }
}