using Core.Entities;
using Core.OrderAggregate;
using Infrastructure.Config;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

public class ApplicationDbContext(DbContextOptions options) : IdentityDbContext<AppUser>(options)
{
    public required DbSet<Product> Products { get; set; }
    public required DbSet<Address> Addresses { get; set; }
    public required DbSet<DeliveryMethod> DeliveryMethods { get; set; }
    public required DbSet<Order> Orders { get; set; }
    public required DbSet<OrderItem> OrderItems { get; set; }

    override protected void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ProductConfiguration).Assembly);
        // modelBuilder.Entity<Product>()
        // .Property(p => p.Price)
        // // .HasColumnType("decimal(18,2)");
        // .HasPrecision(18, 2);
    }
}
