using Microsoft.AspNetCore.Mvc; 
using Microsoft.EntityFrameworkCore;
using ECommerceApI.Model;
using ECommerceApI.Data;

namespace ECommerceApI.Controller;

[ApiController]
[Route("api/[controller]")]
public class CategoryController:ControllerBase{

    private readonly AppDbContext _context;

    public CategoryController(AppDbContext context){
        _context = context;
    }   

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        try
        {
            var categories = await _context.Categories.ToListAsync();
            return Ok(new
            {
                success = true,
                message = "Categories retrieved successfully",
                data = categories
            });
        }
        catch (Exception err)
        {
            return StatusCode(500, new
            {
                success = false,
                message = err.Message
            });
        }
    }

    [HttpPost("add-category")]
    public async Task<IActionResult> CreateCategory([FromBody] Category category){

        if(!ModelState.IsValid)
            return BadRequest(ModelState);
       
       var categoryExist = await _context.Categories.AnyAsync(c=>c.Name.ToLower() == category.Name.ToLower());

        if(categoryExist){
            return StatusCode(400,new{
                success=false,
                message="Category already exist",
                data=""
            });
        }
      
      await _context.Categories.AddAsync(category);
      await _context.SaveChangesAsync();

      return Ok(new{
        success=true,
        message="Category created successfully",
        data=category
      }); 
    }



    [HttpDelete("delete-category/{id}")]
    public async Task<IActionResult> DeleteCategory(int id){

        var category=await _context.Categories.FindAsync(id);
         
        if(category==null){

            return BadRequest(new{
                     success=false,
                      message="Category not exist",
                      data=""
               }); 
        }

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

           return Ok(new{
            success=true,
            message="category delete"
           });

    }

    
}   