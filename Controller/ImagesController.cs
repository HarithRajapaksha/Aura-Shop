using Microsoft.AspNetCore.Mvc;
using ECommerceApI.Services;

namespace ECommerceApI.Controller;

[ApiController]
[Route("api/[controller]")]
public class ImagesController : ControllerBase
{
    private readonly IPhotoService _photoService;

    public ImagesController(IPhotoService photoService)
    {
        _photoService = photoService;
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { success = false, message = "No file was uploaded." });
        }

        var result = await _photoService.AddPhotoAsync(file);

        if (result.Error != null)
        {
            return BadRequest(new { success = false, message = result.Error.Message });
        }

        return Ok(new
        {
            success = true,
            message = "Image uploaded successfully",
            url = result.SecureUrl.AbsoluteUri,
            publicId = result.PublicId
        });
    }

    [HttpDelete("delete/{publicId}")]
    public async Task<IActionResult> DeleteImage(string publicId)
    {
        if (string.IsNullOrEmpty(publicId))
        {
            return BadRequest(new { success = false, message = "Public ID is required." });
        }

        var result = await _photoService.DeletePhotoAsync(publicId);

        if (result.Error != null)
        {
            return BadRequest(new { success = false, message = result.Error.Message });
        }

        return Ok(new
        {
            success = true,
            message = "Image deleted successfully"
        });
    }
}
