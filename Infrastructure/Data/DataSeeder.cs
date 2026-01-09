using System.Reflection;
using System.Text.Json;
using Core.Entities;
using Microsoft.AspNetCore.Identity;

namespace Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context, UserManager<AppUser> userManager)
    {
        var path = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
        if (!userManager.Users.Any(u => u.UserName == "admin@eshop.com"))
        {
            var user = new AppUser
            {
                UserName = "admin@eshop.com",
                Email = "admin@eshop.com",
                FirstName = "Muhammad",
                LastName = "Awadallah",
            };
            await userManager.CreateAsync(user, "Password1!");
            await userManager.AddToRoleAsync(user, "Admin");
        }
        if (!context.Products.Any())
        {
            var productsData = await File.ReadAllTextAsync(path + "/Data/SeedData/products.json");
            var products = JsonSerializer.Deserialize<List<Product>>(productsData);
            if (products == null) return;
            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        }

        if (!context.DeliveryMethods.Any())
        {
            var deliveryData = await File.ReadAllTextAsync(path + "/Data/SeedData/delivery.json");
            var deliveryMethods = JsonSerializer.Deserialize<List<DeliveryMethod>>(deliveryData);
            if (deliveryMethods == null) return;
            context.DeliveryMethods.AddRange(deliveryMethods);
            await context.SaveChangesAsync();
        }
    }
}
