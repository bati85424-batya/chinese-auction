using AutoMapper;
using Microsoft.EntityFrameworkCore;
using WebApplication3.DataContext;
using WebApplication3.DTOs;
using WebApplication3.Models;

namespace WebApplication3.Services
{
    public class GiftService : IGiftService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GiftService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<GiftDto>> GetAllGiftsAsync(string? sortBy)
        {
            var query = _context.Gifts.Include(g => g.Donor).AsQueryable();

            switch (sortBy?.ToLower())
            {
                case "price":
                    query = query.OrderBy(g => g.Price);
                    break;
                case "category":
                    query = query.OrderBy(g => g.Category);
                    break;
                case "popularity":
                    query = query.OrderByDescending(g =>
                        _context.Orders.Count(o => o.Status == OrderStatus.Purchased && o.SelectedGifts.Any(sg => sg.GiftId == g.Id)));
                    break;
            }

            return await EnrichGiftsAsync(query);
        }

        public async Task<List<GiftDto>> SearchAsync(string? giftName, string? donorName, int? buyersCount)
        {
            var query = _context.Gifts.Include(g => g.Donor).AsQueryable();

            if (!string.IsNullOrEmpty(giftName))
                query = query.Where(g => g.Name.Contains(giftName));

            if (!string.IsNullOrEmpty(donorName))
                query = query.Where(g => g.Donor.Name.Contains(donorName));

            if (buyersCount.HasValue)
            {
                var buyerThreshold = buyersCount.Value;
                var gifts = await EnrichGiftsAsync(query);
                return gifts.Where(g => g.BuyersCount >= buyerThreshold).ToList();
            }

            return await EnrichGiftsAsync(query);
        }

        public async Task<GiftDto?> GetGiftByIdAsync(int id)
        {
            var gift = await _context.Gifts.Include(g => g.Donor).FirstOrDefaultAsync(g => g.Id == id);
            return _mapper.Map<GiftDto>(gift);
        }

        public async Task<GiftDto> AddGiftAsync(GiftDto giftDto)
        {
            var gift = _mapper.Map<Gift>(giftDto);
            _context.Gifts.Add(gift);
            await _context.SaveChangesAsync();
            var dto = _mapper.Map<GiftDto>(gift);
            dto.BuyersCount = 0;
            dto.WinnerName = null;
            dto.IsDrawn = false;
            return dto;
        }

        public async Task<bool> UpdateGiftAsync(int id, GiftDto giftDto)
        {
            var gift = await _context.Gifts.FindAsync(id);
            if (gift == null) return false;

            _mapper.Map(giftDto, gift);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteGiftAsync(int id)
        {
            var gift = await _context.Gifts.FindAsync(id);
            if (gift == null) return false;

            _context.Gifts.Remove(gift);
            await _context.SaveChangesAsync();
            return true;
        }

        private async Task<List<GiftDto>> EnrichGiftsAsync(IQueryable<Gift> query)
        {
            var gifts = await query.ToListAsync();
            if (!gifts.Any()) return new List<GiftDto>();

            var giftIds = gifts.Select(g => g.Id).ToArray();
            var purchasedOrders = await _context.Orders
                .Where(o => o.Status == OrderStatus.Purchased)
                .Include(o => o.SelectedGifts)
                .ToListAsync();

            var buyersByGift = purchasedOrders
                .SelectMany(o => o.SelectedGifts.Where(sg => giftIds.Contains(sg.GiftId)).Select(sg => new { GiftId = sg.GiftId, CustomerId = o.CustomerId }))
                .GroupBy(x => x.GiftId)
                .ToDictionary(g => g.Key, g => g.Select(x => x.CustomerId).Distinct().Count());

            var winners = await _context.Winners
                .Include(w => w.Customer)
                .Where(w => giftIds.Contains(w.GiftId))
                .ToDictionaryAsync(w => w.GiftId, w => $"{w.Customer.FirstName} {w.Customer.LastName}".Trim());

            return gifts.Select(g =>
            {
                var dto = _mapper.Map<GiftDto>(g);
                dto.BuyersCount = buyersByGift.TryGetValue(g.Id, out var count) ? count : 0;
                dto.IsDrawn = winners.ContainsKey(g.Id);
                dto.WinnerName = winners.TryGetValue(g.Id, out var winnerName) ? winnerName : null;
                return dto;
            }).ToList();
        }
    }
}
