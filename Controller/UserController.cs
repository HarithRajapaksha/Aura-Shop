using Microsoft.AspNetCore.Mvc; 
using Microsoft.EntityFrameworkCore;
using ECommerceApI.Model;
using ECommerceApI.Data;
using ECommerceApI.DTO;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;  

namespace ECommerceApI.Controller;

[ApiController]
[Route("api/[controller]")]
public class UserController:ControllerBase{

    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public UserController(AppDbContext context,IConfiguration configuration){
        _context =context;
        _configuration = configuration;
    }   

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] UserRegisterDTO dto){
            
        if(!ModelState.IsValid)
                return BadRequest(ModelState);
       
       var userExist = await _context.Users.AnyAsync(u=>u.Email.ToLower() == dto.Email.ToLower());

        if(userExist){
            return StatusCode(400,new{
                success=false,
                message="User already exist",
                data=""
            });
        }
      
      string hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

      var newUser = new User{
        Name=dto.Name,
        Email=dto.Email,
        Password=hashedPassword,
        Role=dto.Role,
        CreatedAt = DateTime.UtcNow,
        UpdatedAt = DateTime.UtcNow
      }; 

      await _context.Users.AddAsync(newUser);
      await _context.SaveChangesAsync();

      return Ok(new{
        success=true,
        message="User registered successfully",
        data=newUser
      }); 
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] UserLoginDTO dto){
        if(!ModelState.IsValid)
        return BadRequest(ModelState);

        //find user by email
        var user=await _context.Users.FirstOrDefaultAsync(u=>u.Email.ToLower() == dto.Email.ToLower());  

        if(user == null){
            return StatusCode(401,new{
                success=false,
                message="User not found",
                data=""
            });
        }
        
        //check password
        bool isPasswordValid = BCrypt.Net.BCrypt.Verify(dto.Password,user.Password);
        if(!isPasswordValid){
            return StatusCode(401,new{
                success=false,
                message="Invalid password",
                data=""
            });
        }

       string token = GenerateJwtToken(user);

      return Ok(new
        {
            success=true,
            message="Login success",
            token = token,
            user = new
            {
                id = user.Id,
                name = user.Name,
                email = user.Email,
                role = user.Role.ToString()
            }
        });
    }


     private string GenerateJwtToken(User user)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        
        var jwtKey = _configuration["Jwt:Key"] 
            ?? throw new InvalidOperationException("JWT Secret Key is not configured.");
        var key = Encoding.UTF8.GetBytes(jwtKey);
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddMinutes(double.Parse(_configuration["Jwt:ExpireMinutes"] ?? "60")),
            Issuer = _configuration["Jwt:Issuer"],
            Audience = _configuration["Jwt:Audience"],
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}  




