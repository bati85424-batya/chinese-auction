using AutoMapper;
using Microsoft.EntityFrameworkCore;
using SkiaSharp;
using WebApplication3.DTOs;
using WebApplication3.Models; // וודאי שהאותיות (קטנות/גדולות) תואמות לשם התיקייה אצלך
using WebApplication3.Repositories;
using WebApplication3.Services;

namespace WebApplication3.Services
{
    public class OrderService : IOrderService
    {
        // שינוי: עובדים מול Repository ולא מול Context ישירות
        private readonly IOrderRepository _orderRepo;
        private readonly IMapper _mapper;

        public OrderService(IOrderRepository orderRepo, IMapper mapper)
        {
            _orderRepo = orderRepo;
            _mapper = mapper;
        }

        public async Task<List<OrderDto>> GetAllAsync()
        {
            // שימוש ב-GetQueryable כדי להוסיף Include (טעינת המתנות הקשורות)
            var query = _orderRepo.GetQueryable().Include(o => o.SelectedGifts);

            var orders = await query.ToListAsync();
            return _mapper.Map<List<OrderDto>>(orders);
        }

        public async Task<OrderDto> CreateAsync(OrderDto dto)
        {
            var order = new Order
            {
                CustomerId = dto.CustomerId,
                Status = OrderStatus.Draft, // הזמנה מתחילה כטיוטה
                OrderDate = DateTime.Now
            };

            // הוספת המתנות שנבחרו לרשימה
            foreach (var giftId in dto.GiftIds)
            {
                order.SelectedGifts.Add(new GiftOrder { GiftId = giftId });
            }

            // שמירה דרך ה-Repository
            await _orderRepo.AddAsync(order);
            await _orderRepo.SaveChangesAsync();

            return _mapper.Map<OrderDto>(order);
        }

        public async Task<bool> ConfirmOrderAsync(int id)
        {
            var order = await _orderRepo.GetByIdAsync(id);

            // ניתן לאשר רק הזמנות שקיימות והן במצב טיוטה
            if (order == null || order.Status != OrderStatus.Draft) return false;

            order.Status = OrderStatus.Purchased;
            await _orderRepo.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var order = await _orderRepo.GetByIdAsync(id);

            // ניתן למחוק רק הזמנות שקיימות והן במצב טיוטה
            if (order == null || order.Status != OrderStatus.Draft) return false;

            _orderRepo.Delete(order);
            await _orderRepo.SaveChangesAsync();
            return true;
        }
        public async Task<OrderDto> GetByIdAsync(int id)
        {
            // משתמשים ב-Repository כדי להביא את ההזמנה כולל המתנות שנבחרו
            var order = await _orderRepo.GetQueryable()
                .Include(o => o.SelectedGifts)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return null;

            // משתמשים ב-Mapper (כמו בשאר הפונקציות שלך) כדי להפוך את האובייקט ל-DTO
            return _mapper.Map<OrderDto>(order);
        }
    }
}