using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using ECommerceApI.Data;
using ECommerceApI.Model;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerceApI.Controller
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrderController(AppDbContext context)
        {
            _context = context;
        }

        // Helper to extract UserId from JWT token claims
        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }
            return int.Parse(userIdClaim);
        }

        // Helper to verify if logged in user is Admin
        private bool IsAdmin()
        {
            var roleClaim = User.FindFirst(ClaimTypes.Role)?.Value;
            return roleClaim == "Admin";
        }

        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout()
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var userId = GetUserId();

                // Get active cart with items and product details
                var cart = await _context.Carts
                    .Include(c => c.CartItems)
                    .ThenInclude(ci => ci.Product)
                    .FirstOrDefaultAsync(c => c.UserId == userId);

                if (cart == null || !cart.CartItems.Any())
                {
                    return BadRequest(new { success = false, message = "Your cart is empty." });
                }

                double totalAmount = 0;
                var orderItemsList = new List<OrderItems>();

                // Validate stock and compute total
                foreach (var item in cart.CartItems)
                {
                    if (item.Product == null)
                    {
                        return BadRequest(new { success = false, message = "One of the products in your cart no longer exists." });
                    }

                    if (item.Product.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new { success = false, message = $"Insufficient stock for product '{item.Product.Name}'. Available stock: {item.Product.StockQuantity}." });
                    }

                    totalAmount += item.Product.Price * item.Quantity;

                    // Create order item
                    var orderItem = new OrderItems
                    {
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        PriceAtPurchase = item.Product.Price
                    };

                    orderItemsList.Add(orderItem);

                    // Decrement stock quantity
                    item.Product.StockQuantity -= item.Quantity;
                }

                // Create Order
                var order = new Order
                {
                    UserId = userId,
                    OrderDate = DateTime.UtcNow,
                    Status = OrderStatus.Pending,
                    TotalAmount = totalAmount
                };

                await _context.Orders.AddAsync(order);
                await _context.SaveChangesAsync(); // Generates order.Id

                // Associate order items with order
                foreach (var orderItem in orderItemsList)
                {
                    orderItem.OrderId = order.Id;
                    await _context.OrderItems.AddAsync(orderItem);
                }

                // Clear cart items
                _context.CartItems.RemoveRange(cart.CartItems);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new
                {
                    success = true,
                    message = "Checkout successful! Order placed.",
                    data = order
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            try
            {
                var userId = GetUserId();

                var orders = await _context.Orders
                    .Where(o => o.UserId == userId)
                    .Include(o => o.User)
                    .Select(o => new
                    {
                        o.Id,
                        o.OrderDate,
                        o.Status,
                        o.TotalAmount,
                        o.UserId,
                        Items = _context.OrderItems
                            .Where(oi => oi.OrderId == o.Id)
                            .Include(oi => oi.product)
                            .ThenInclude(p => p.ProductImages)
                            .ToList()
                    })
                    .OrderByDescending(o => o.OrderDate)
                    .ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "Orders retrieved successfully",
                    data = orders
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // Admin-only: Get all orders
        [HttpGet]
        public async Task<IActionResult> GetAllOrders()
        {
            try
            {
                if (!IsAdmin())
                {
                    return StatusCode(403, new { success = false, message = "Access denied. Admin role required." });
                }

                var orders = await _context.Orders
                    .Include(o => o.User)
                    .Select(o => new
                    {
                        o.Id,
                        o.OrderDate,
                        o.Status,
                        o.TotalAmount,
                        o.UserId,
                        UserEmail = o.User != null ? o.User.Email : "",
                        UserName = o.User != null ? o.User.Name : "",
                        Items = _context.OrderItems
                            .Where(oi => oi.OrderId == o.Id)
                            .Include(oi => oi.product)
                            .ThenInclude(p => p.ProductImages)
                            .ToList()
                    })
                    .OrderByDescending(o => o.OrderDate)
                    .ToListAsync();

                return Ok(new
                {
                    success = true,
                    message = "All orders retrieved successfully",
                    data = orders
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }

        // Admin-only: Update Order Status
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] OrderStatus status)
        {
            try
            {
                if (!IsAdmin())
                {
                    return StatusCode(403, new { success = false, message = "Access denied. Admin role required." });
                }

                var order = await _context.Orders.FindAsync(id);
                if (order == null)
                {
                    return NotFound(new { success = false, message = "Order not found" });
                }

                order.Status = status;
                await _context.SaveChangesAsync();

                return Ok(new
                {
                    success = true,
                    message = "Order status updated successfully",
                    data = order
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = ex.Message });
            }
        }
    }
}
