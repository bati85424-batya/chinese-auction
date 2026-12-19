using WebApplication3.DataContext;
using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly AppDbContext _context;
        public OrderRepository(AppDbContext context) => _context = context;
        public IQueryable<Order> GetQueryable() => _context.Orders.AsQueryable();
        public async Task AddAsync(Order order) => await _context.Orders.AddAsync(order);
        public void Delete(Order order) => _context.Orders.Remove(order);
        public async Task<Order?> GetByIdAsync(int id) => await _context.Orders.FindAsync(id);
        public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    }
}