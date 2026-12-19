using AutoMapper;
using WebApplication3.DTOs;
using WebApplication3.Models;
using WebApplication3.Repositories;
using Microsoft.EntityFrameworkCore;

namespace WebApplication3.Services
{
    public class DonorService :IDonorService
    {
        private readonly IDonorRepository _repository;
        private readonly IMapper _mapper;

        public DonorService(IDonorRepository repository, IMapper mapper)
        {
            _repository = repository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<DonorDto>> GetAllAsync()
        {
            var items = await _repository.GetAllAsync();
            return _mapper.Map<IEnumerable<DonorDto>>(items);
        }

        public async Task<DonorDto?> GetByIdAsync(int id)
        {
            var item = await _repository.GetByIdAsync(id);
            return _mapper.Map<DonorDto>(item);
        }


        public async Task<DonorDto> AddAsync(DonorDto dto)
        {
            var item = _mapper.Map<Donor>(dto);
            await _repository.AddAsync(item);
            await _repository.SaveChangesAsync();
            dto.Id = item.Id;
            return dto;
        }

        public async Task<bool> UpdateAsync(int id, DonorDto dto)
        {
            var existingDonor = await _repository.GetByIdAsync(id);
            if (existingDonor == null) return false;
            existingDonor.Name = dto.Name;
            existingDonor.Email = dto.Email;
            _repository.Update(existingDonor);
            await _repository.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var item = await _repository.GetByIdAsync(id);
            if (item == null) return false;
            _repository.Delete(item);
            await _repository.SaveChangesAsync();
            return true;
        }

        public async Task<List<DonorDto>> FilterAsync(string? name, string? email, string? giftName )
        {
            var query = _repository.GetQueryable()
                                   .Include(d => d.Gift) 
                                   .AsQueryable();

            if (!string.IsNullOrEmpty(name))
                query = query.Where(d => d.Name.Contains(name));

            if (!string.IsNullOrEmpty(email))
                query = query.Where(d => d.Email.Contains(email));

            if (!string.IsNullOrEmpty(giftName))
                query = query.Where(d => d.Gift.Any(g => g.Name.Contains(giftName)));

            var donors = await query.ToListAsync();
            return _mapper.Map<List<DonorDto>>(donors);
        }
    }
}