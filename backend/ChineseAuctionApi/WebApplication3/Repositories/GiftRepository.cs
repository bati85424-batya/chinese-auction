using WebApplication3.DataContext;
using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public class GiftRepository : IGiftRepository
    {
        private readonly AppDbContext _context;
        public GiftRepository(AppDbContext context) => _context = context;
        public IQueryable<Gift> GetQueryable() => _context.Gifts.AsQueryable();
        public async Task<Gift?> GetByIdAsync(int id) => await _context.Gifts.FindAsync(id);
        public async Task AddAsync(Gift gift) => await _context.Gifts.AddAsync(gift);
        public void Update(Gift gift) => _context.Gifts.Update(gift);
        public void Delete(Gift gift) => _context.Gifts.Remove(gift);
        public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    }
}