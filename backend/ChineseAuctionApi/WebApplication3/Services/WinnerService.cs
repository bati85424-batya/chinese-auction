using AutoMapper;
using Microsoft.EntityFrameworkCore;
using WebApplication3.DTOs;
using WebApplication3.Models;
using WebApplication3.Repositories;

namespace WebApplication3.Services
{
    public class WinnerService : IWinnerService
    {
        private readonly IWinnerRepository _winnerRepo;
        private readonly IOrderRepository _orderRepo;
        private readonly ISimpleEmailService _emailService;
        private readonly IMapper _mapper;

        public WinnerService(IWinnerRepository winnerRepo, IOrderRepository orderRepo,
                             ISimpleEmailService emailService, IMapper mapper)
        {
            _winnerRepo = winnerRepo;
            _orderRepo = orderRepo;
            _emailService = emailService;
            _mapper = mapper;
        }

        public async Task<WinnerDto?> DrawWinnerAsync(int giftId)
        {
            var existingWinner = await _winnerRepo.GetQueryable()
                .Include(w => w.Customer).Include(w => w.Gift)
                .FirstOrDefaultAsync(w => w.GiftId == giftId);

            if (existingWinner != null) return _mapper.Map<WinnerDto>(existingWinner);

            var participants = await _orderRepo.GetQueryable()
                .Where(o => o.Status == OrderStatus.Purchased && o.SelectedGifts.Any(g => g.GiftId == giftId))
                .Include(o => o.Customer)
                .Select(o => o.Customer)
                .Distinct()
                .ToListAsync();

            if (!participants.Any()) return null;

            var rnd = new Random();
            var winnerCustomer = participants[rnd.Next(participants.Count)];

            var winner = new Winner
            {
                GiftId = giftId,
                CustomerId = winnerCustomer.Id,
                DrawDate = DateTime.Now
            };

            await _winnerRepo.AddAsync(winner);
            await _winnerRepo.SaveChangesAsync();

            // שליחת מייל
            _emailService.SendEmail(winnerCustomer.Email, "זכית בהגרלה!", "מזל טוב זכית במתנה!");

            return _mapper.Map<WinnerDto>(winner);
        }

        public async Task<List<WinnerDto>> GetAllWinnersAsync()
        {
            var winners = await _winnerRepo.GetQueryable()
                .Include(w => w.Customer)
                .Include(w => w.Gift)
                .ToListAsync();

            return _mapper.Map<List<WinnerDto>>(winners);
        }
    }
}
