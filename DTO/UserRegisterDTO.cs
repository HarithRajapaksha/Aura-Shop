using System.ComponentModel.DataAnnotations;
using ECommerceApI.Model;

namespace ECommerceApI.DTO;

public class UserRegisterDTO{

    [Required]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6,ErrorMessage = "Password must be least 6 characters long")]
    public string Password { get; set; } = string.Empty;

   public UserRole Role{get; set;}=UserRole.User;
}