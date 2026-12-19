using Moq;
using Xunit;
using WebApplication3.Services;
using WebApplication3.Interfaces;
using WebApplication3.Models;
using WebApplication3.DTOs;
using AutoMapper;
using WebApplication3.Repositories;
using WebApplication3.DataContext;

namespace WebApplication3.Tests
{
    public class OrderServiceTests
    {
        private readonly Mock<IOrderRepository> _orderRepoMock;
        private readonly Mock<IMapper> _mapperMock;
        private readonly OrderService _orderService;

        public OrderServiceTests()
        {
            // 1. יוצרים מוק (Mock) ל-Repository במקום ל-Context
            _orderRepoMock = new Mock<IOrderRepository>();
            _mapperMock = new Mock<IMapper>();

            // 2. התיקון: מזריקים את ה-Repo המדומה לתוך ה-Service
            // שים לב: משתמשים ב-_orderRepoMock.Object ולא ב-mockContext
            _orderService = new OrderService(
                _orderRepoMock.Object,
                _mapperMock.Object
            );
        }

        [Fact]
        public void Service_Should_Be_Initialized()
        {
            // בדיקה שהשירות נוצר בהצלחה
            Assert.NotNull(_orderService);
        }
    }
}