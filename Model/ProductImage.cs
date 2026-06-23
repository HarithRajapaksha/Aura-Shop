using System.ComponentModel.DataAnnotations;    
using System.Text.Json.Serialization;
namespace ECommerceApI.Model;

public class ProductImage{

    public int Id{set;get;}

    public string ImageUrl { get; set; } = string.Empty;

    public int ProductId { get; set; }
    
    [JsonIgnore]
    public Product? Product { get; set; }
}