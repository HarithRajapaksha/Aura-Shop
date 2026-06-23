using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ECommerceApI.Model;
using Microsoft.EntityFrameworkCore;

namespace ECommerceApI.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            // Apply migrations automatically if any pending
            if ((await context.Database.GetPendingMigrationsAsync()).Any())
            {
                await context.Database.MigrateAsync();
            }

            // Seed Admin User
            var adminExist = await context.Users.AnyAsync(u => u.Email.ToLower() == "admin@ecommerce.com");
            if (!adminExist)
            {
                var adminUser = new User
                {
                    Name = "Admin User",
                    Email = "admin@ecommerce.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                    Role = UserRole.Admin,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                await context.Users.AddAsync(adminUser);
                await context.SaveChangesAsync();
            }

            // Seed Customer User
            var customerExist = await context.Users.AnyAsync(u => u.Email.ToLower() == "customer@ecommerce.com");
            if (!customerExist)
            {
                var customerUser = new User
                {
                    Name = "John Customer",
                    Email = "customer@ecommerce.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Customer123!"),
                    Role = UserRole.User,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };
                await context.Users.AddAsync(customerUser);
                await context.SaveChangesAsync();
            }

            // Ensure Categories exist
            var electronics = await context.Categories.FirstOrDefaultAsync(c => c.Name == "Electronics");
            if (electronics == null)
            {
                electronics = new Category { Name = "Electronics", Description = "Gadgets, devices, smart appliances, and tech accessories." };
                await context.Categories.AddAsync(electronics);
                await context.SaveChangesAsync();
            }

            var apparel = await context.Categories.FirstOrDefaultAsync(c => c.Name == "Apparel");
            if (apparel == null)
            {
                apparel = new Category { Name = "Apparel", Description = "Premium clothing, activewear, footwear, and accessories." };
                await context.Categories.AddAsync(apparel);
                await context.SaveChangesAsync();
            }

            var books = await context.Categories.FirstOrDefaultAsync(c => c.Name == "Books");
            if (books == null)
            {
                books = new Category { Name = "Books", Description = "Fiction, non-fiction, self-help, and academic books." };
                await context.Categories.AddAsync(books);
                await context.SaveChangesAsync();
            }

            var homeKitchen = await context.Categories.FirstOrDefaultAsync(c => c.Name == "Home & Kitchen");
            if (homeKitchen == null)
            {
                homeKitchen = new Category { Name = "Home & Kitchen", Description = "Modern furniture, decor, utensils, and home improvement tools." };
                await context.Categories.AddAsync(homeKitchen);
                await context.SaveChangesAsync();
            }

            // Seed Products
            if (!await context.Products.AnyAsync())
            {

                var products = new List<Product>
                {
                    new Product
                    {
                        Name = "Wireless Noise-Cancelling Headphones",
                        Description = "Experience pure sound with premium active noise cancellation, 40-hour battery life, and ultra-comfortable memory foam earcups.",
                        Price = 149.99,
                        StockQuantity = 45,
                        CategoryId = electronics.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80" }
                        }
                    },
                    new Product
                    {
                        Name = "Smartwatch Series X",
                        Description = "Track your workouts, monitor heart rate and blood oxygen levels, and receive calls and notifications on a vibrant 1.9-inch always-on display.",
                        Price = 199.50,
                        StockQuantity = 25,
                        CategoryId = electronics.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80" }
                        }
                    },
                    new Product
                    {
                        Name = "Minimalist Canvas Backpack",
                        Description = "Designed for daily commutes and weekend adventures. Includes a padded 15-inch laptop sleeve, water-resistant base, and hidden security pockets.",
                        Price = 45.00,
                        StockQuantity = 60,
                        CategoryId = apparel.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80" }
                        }
                    },
                    new Product
                    {
                        Name = "Classic Leather Denim Jacket",
                        Description = "Crafted from durable heavy-duty organic cotton denim with a soft cotton lining. Features metal buttons and multiple functional utility pockets.",
                        Price = 85.00,
                        StockQuantity = 30,
                        CategoryId = apparel.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80" }
                        }
                    },
                    new Product
                    {
                        Name = "Clean Code: A Handbook of Agile Software Craftsmanship",
                        Description = "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. Learn how to write good code and clean up bad code.",
                        Price = 32.99,
                        StockQuantity = 15,
                        CategoryId = books.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&auto=format&fit=crop&q=80" }
                        }
                    },
                    new Product
                    {
                        Name = "Ergonomic Mesh Office Chair",
                        Description = "Stay comfortable all day with breathable mesh back support, adjustable 3D armrests, dynamic lumbar support, and smooth multi-directional casters.",
                        Price = 179.99,
                        StockQuantity = 12,
                        CategoryId = homeKitchen.Id,
                        ProductImages = new List<ProductImage>
                        {
                            new ProductImage { ImageUrl = "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80" }
                        }
                    }
                };

                await context.Products.AddRangeAsync(products);
                await context.SaveChangesAsync();
            }
        }
    }
}
