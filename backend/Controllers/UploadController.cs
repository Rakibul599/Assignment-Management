using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;

namespace AssignmentManagement.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UploadController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;

    public UploadController(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> UploadFile(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "No file was uploaded." });
        }

        // Limit file size (30MB)
        if (file.Length > 30 * 1024 * 1024)
        {
            return BadRequest(new { message = "File size exceeds the 30MB limit." });
        }

        var allowedExtensions = new[] { ".pdf", ".doc", ".docx", ".zip", ".rar", ".txt", ".png", ".jpg", ".jpeg", ".ppt", ".pptx", ".xls", ".xlsx" };
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new { message = $"File type {extension} is not supported. Please upload PDF, DOCX, ZIP, or images." });
        }

        // Ensure upload directory exists
        var webRoot = _environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        var uploadsDir = Path.Combine(webRoot, "uploads");

        if (!Directory.Exists(uploadsDir))
        {
            Directory.CreateDirectory(uploadsDir);
        }

        // Generate unique filename
        var safeOriginalName = Path.GetFileNameWithoutExtension(file.FileName);
        safeOriginalName = string.Join("_", safeOriginalName.Split(Path.GetInvalidFileNameChars()));
        if (safeOriginalName.Length > 50) safeOriginalName = safeOriginalName.Substring(0, 50);

        var uniqueFileName = $"{Guid.NewGuid():N}_{safeOriginalName}{extension}";
        var filePath = Path.Combine(uploadsDir, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var fileUrl = $"/uploads/{uniqueFileName}";

        return Ok(new
        {
            fileName = file.FileName,
            fileUrl = fileUrl,
            fileSize = file.Length,
            contentType = file.ContentType
        });
    }

    [HttpGet("/uploads/{fileName}")]
    [HttpHead("/uploads/{fileName}")]
    [AllowAnonymous]
    public IActionResult GetUploadedFile(string fileName)
    {
        // Sanitize fileName to prevent directory traversal
        var cleanFileName = Path.GetFileName(fileName);
        var webRoot = _environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        var filePath = Path.Combine(webRoot, "uploads", cleanFileName);

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound(new { message = "File not found." });
        }

        var provider = new FileExtensionContentTypeProvider();
        if (!provider.TryGetContentType(cleanFileName, out var contentType))
        {
            contentType = "application/octet-stream";
        }

        return PhysicalFile(filePath, contentType, enableRangeProcessing: true);
    }
}
