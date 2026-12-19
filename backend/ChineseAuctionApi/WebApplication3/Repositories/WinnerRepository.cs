using WebApplication3.DataContext;
using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public class WinnerRepository : IWinnerRepository
    {
        private readonly AppDbContext _context;
        public WinnerRepository(AppDbContext context) => _context = context;
        public IQueryable<Winner> GetQueryable() => _context.Winners.AsQueryable();
        public async Task AddAsync(Winner winner) => await _context.Winners.AddAsync(winner);
        public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    }
}