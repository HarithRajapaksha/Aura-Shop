using System.ComponentModel.DataAnnotations;    
namespace ECommerceApI.Model;

public class Product{

    public int Id{get; set;}

    [Required]
    public string Name{get; set;}=string.Empty;

    [Required]
    public string Description{get; set;}=string.Empty;

    [Required]
    public double Price{get; set;}
    public int StockQuantity{get; set;}
    public List<ProductImage> ProductImages { get; set; } = new();

    public int CategoryId {get; set;}

    public Category? Category{get; set;}

}