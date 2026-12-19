using Microsoft.EntityFrameworkCore;
using WebApplication3.DataContext;
using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public class DonorRepository : IDonorRepository
    {
        public IQueryable<Donor> GetQueryable()
        {
            return _context.Donors.AsQueryable();
        } 
        private readonly AppDbContext _context;
        public DonorRepository(AppDbContext context) => _context = context;
        public async Task<IEnumerable<Donor>> GetAllAsync() => await _context.Donors.ToListAsync();
        public async Task<Donor?> GetByIdAsync(int id) => await _context.Donors.FindAsync(id);
        public async Task AddAsync(Donor donor) => await _context.Donors.AddAsync(donor);
        public void Update(Donor donor) => _context.Donors.Update(donor);
        public void Delete(Donor donor) => _context.Donors.Remove(donor);
        public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    }
}