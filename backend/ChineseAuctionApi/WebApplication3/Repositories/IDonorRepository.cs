using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public interface IDonorRepository
    {
        IQueryable<Donor> GetQueryable();
        Task<IEnumerable<Donor>> GetAllAsync();
        Task<Donor?> GetByIdAsync(int id);
        Task AddAsync(Donor donor);
        void Update(Donor donor);
        void Delete(Donor donor);
        Task SaveChangesAsync();
    }
}