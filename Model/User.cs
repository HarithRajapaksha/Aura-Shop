using System.ComponentModel.DataAnnotations;    
namespace ECommerceApI.Model;

public class User{

    public int Id {get; set;}
    public string Name {get; set;}

     [Required]
    public string Email {get; set;}=string.Empty;
    
      [Required]
    public string Password {get; set;}= string.Empty;
    
    public UserRole Role {get; set;} = UserRole.User;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

}

