using AutoMapper;
using WebApplication3.DTOs;
using WebApplication3.Models;

namespace WebApplication3.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Customer, CustomerDto>().ReverseMap();
            CreateMap<Donor, DonorDto>().ReverseMap();
            CreateMap<Gift, GiftDto>().ReverseMap();
            CreateMap<Order, OrderDto>()
                .ForMember(d => d.GiftIds, opt => opt.MapFrom(s => s.SelectedGifts.Select(g => g.GiftId)))
                .ForMember(d => d.Status, opt => opt.MapFrom(s => s.Status.ToString()));
            CreateMap<Winner, WinnerDto>()
                .ForMember(d => d.CustomerFirstName, opt => opt.MapFrom(s => s.Customer.FirstName))
                .ForMember(d => d.GiftName, opt => opt.MapFrom(s => s.Gift.Name));
        }
    }
}
