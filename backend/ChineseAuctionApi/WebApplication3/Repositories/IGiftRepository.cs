using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public interface IGiftRepository
    {
        IQueryable<Gift> GetQueryable();
        Task<Gift?> GetByIdAsync(int id);
        Task AddAsync(Gift gift);
        void Update(Gift gift);
        void Delete(Gift gift);
        Task SaveChangesAsync();
    }
}