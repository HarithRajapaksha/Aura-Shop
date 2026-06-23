using Microsoft.AspNetCore.Mvc; 
using Microsoft.EntityFrameworkCore;
using ECommerceApI.Model;
using ECommerceApI.Data;
using ECommerceApI.DTO;

namespace ECommerceApI.Controller;

[ApiController]
[Route("api/[controller]")]
public class ProductController:ControllerBase{

    private readonly AppDbContext _context;

    public ProductController(AppDbContext context){
        _context=context;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts([FromQuery] int? categoryId, [FromQuery] string? search)
    {
        try
        {
            var query = _context.Products
                .Include(p => p.ProductImages)
                .AsQueryable();

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrEmpty(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(p => p.Name.ToLower().Contains(lowerSearch) || 
                                         p.Description.ToLower().Contains(lowerSearch));
            }

            var products = await query.ToListAsync();

            return Ok(new
            {
                success = true,
                message = "Products retrieved successfully",
                data = products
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

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProductById(int id)
    {
        try
        {
            var product = await _context.Products
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "Product not found"
                });
            }

            return Ok(new
            {
                success = true,
                message = "Product retrieved successfully",
                data = product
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

    [HttpPost("add-product")]
    public async Task<IActionResult> ProductAdd([FromBody] Product product){
             
             try{

                if(!ModelState.IsValid)
                    return BadRequest(ModelState);
                
                //Check category availability
                var existCat =await _context.Categories.AnyAsync(c=>c.Id == product.CategoryId);

                if(!existCat){
                    return BadRequest(new{
                        success=false,
                        message="Not available category"
                    });
                }

                await _context.Products.AddAsync(product);
                await _context.SaveChangesAsync();

                return Ok(new {
                    success=true,
                    message="Product Data added success",
                    data=product
                });


             }catch(Exception err){

                return StatusCode(500,new{
                    success=false,
                    message=err.Message
                });

             }
    }

//update products
[HttpPatch("update-products/{id}")]
public async Task<IActionResult> UpdateProduct(int id, [FromBody] ProductDTO dto)
{
    var product = await _context.Products.FindAsync(id);

    if (product == null)
    {
        return NotFound(new
        {
            success = false,
            message = "Product not found"
        });
    }

    if (dto.Name != null)
        product.Name = dto.Name;

    if (dto.Description != null)
        product.Description = dto.Description;

    if (dto.Price.HasValue)
        product.Price = dto.Price.Value;

    if (dto.StockQuantity.HasValue)
        product.StockQuantity = dto.StockQuantity.Value;

    if (dto.ImageUrls != null)
    {
        product.ProductImages = dto.ImageUrls
            .Select(url => new ProductImage { ImageUrl = url })
            .ToList();
    }

    if (dto.CategoryId.HasValue)
    {
        var categoryExists = await _context.Categories
            .AnyAsync(c => c.Id == dto.CategoryId.Value);

        if (!categoryExists)
        {
            return BadRequest(new
            {
                success = false,
                message = "Category not found"
            });
        }

        product.CategoryId = dto.CategoryId.Value;
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        success = true,
        message = "Product updated successfully",
        data = product
    });
}



//Delete products
[HttpDelete("delete-product/{id}")]
public async Task<IActionResult> deleteProduct(int id){

     try{

     //get id by product
     var existProduct=await _context.Products.FindAsync(id);

     if(existProduct==null){
        return BadRequest(new{
            success=false,
            message="Product not available"
        });
     }

      _context.Products.Remove(existProduct);
      await _context.SaveChangesAsync();

       return Ok(new{
            success=true,
            message="Product added success"
        });
     }catch(Exception err){
          return StatusCode(500 ,new{
            success=false,
            message=err.Message
          });
     }
}


}