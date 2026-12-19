using WebApplication3.Models;
namespace WebApplication3.Repositories
{
    public interface IWinnerRepository
    {
        IQueryable<Winner> GetQueryable();
        Task AddAsync( Winner winner);
        Task SaveChangesAsync();
    }
}