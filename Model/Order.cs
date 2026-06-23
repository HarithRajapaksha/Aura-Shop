namespace ECommerceApI.Model;

public class Order{
    public int Id{get;set;}
    public DateTime OrderDate{get;set;}=DateTime.UtcNow;
    public OrderStatus Status{get;set;}
    public double TotalAmount{get;set;}
    
    public int UserId{get; set;}

    public User? User{get; set;}

}