using System.Text.Json.Serialization;

namespace ECommerceApI.Model;

public class OrderItems{
    public int Id{set; get;}
    public int Quantity{set; get;}
    public double PriceAtPurchase{set; get;}
    public int OrderId{set; get;}
    public int ProductId{set;get;}
    
    [JsonIgnore]
    public Order? Order{get; set;}
    public Product? product{get;set;}
}