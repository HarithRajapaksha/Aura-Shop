using System.ComponentModel.DataAnnotations;

namespace ECommerceApI.DTO;

public class ProductDTO
{
    [Required]
    public string? Name { get; set; } = string.Empty;

    [Required]
    public string? Description { get; set; } = string.Empty;

    [Required]
    public double? Price { get; set; }

    public int? StockQuantity { get; set; }

    [Required]
    public int? CategoryId { get; set; }

    public List<string>? ImageUrls { get; set; } = new();
}