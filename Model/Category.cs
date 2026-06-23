using System.ComponentModel.DataAnnotations;    
using System.Text.Json.Serialization;

namespace ECommerceApI.Model;

public class Category{
   
    public int Id {get; set;}

    [Required]
    public string Name {get; set;}=string.Empty;

    [Required]
    public string Description {get; set;}=string.Empty;

    [JsonIgnore]
    public List<Product> Products{get;set;} = new();
}