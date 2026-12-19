using Microsoft.EntityFrameworkCore;
using WebApplication3.Models;

namespace WebApplication3.DataContext
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Donor> Donors { get; set; }
        public DbSet<Gift> Gifts { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<Winner> Winners { get; set; }
        public DbSet<GiftOrder> GiftOrders { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<SystemSettings> Settings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // כפיית שמות הטבלאות כדי למנוע שגיאות Invalid object name
            modelBuilder.Entity<Gift>().ToTable("Gifts");
            modelBuilder.Entity<User>().ToTable("Users");
            modelBuilder.Entity<Donor>().ToTable("Donors");

            // הגדרה מפורשת של הקשר רבים-לרבים
            modelBuilder.Entity<GiftOrder>()
                .ToTable("GiftOrders")
                .HasOne(go => go.Order)
                .WithMany(o => o.SelectedGifts)
                .HasForeignKey(go => go.OrderId);

            modelBuilder.Entity<GiftOrder>()
                .HasOne(go => go.Gift)
                .WithMany()
                .HasForeignKey(go => go.GiftId);
        }
    }
}