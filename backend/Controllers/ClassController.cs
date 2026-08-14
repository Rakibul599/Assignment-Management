using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;


namespace AssignmentManagement.Controllers;
[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class ClassController : ControllerBase
{
    private readonly IClassService _classService;
    public ClassController(IClassService classService)
    {
        _classService = classService;
    }
    [HttpGet("api/classes")]
    public async Task<IActionResult> GetAllClasses()
    {
        var classes = await _classService.GetAllClassesAsync();
        return Ok(classes);
    }
    [HttpGet("api/classes/{id}")]
    public async Task<IActionResult> GetClassById(int id)
    {
        var classObj = await _classService.GetClassByIdAsync(id);
        if (classObj == null)
        {
            return NotFound(new { message = "Class not found" }); 
        }
        return Ok(classObj);
    }
    [HttpPost("api/classes")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> CreateClass([FromBody] ClassDto classDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }
        var createdClass = await _classService.CreateClassAsync(classDto);
        return CreatedAtAction(nameof(GetClassById), new { id = createdClass.Id }, createdClass);

    }
    [HttpPut("api/classes/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> UpdateClass(int id, [FromBody] ClassDto classDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }
        var updatedClass = await _classService.UpdateClassAsync(id, classDto);
        if (updatedClass == null)
        {
            return NotFound(new { message = "Class not found" });
        }
        return Ok(updatedClass);
    }
    [HttpDelete("api/classes/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> DeleteClass(int id)
    {
        var isDeleted = await _classService.DeleteClassAsync(id);
        if (!isDeleted)
        {
            return NotFound(new { message = "Class not found" });
        }
        return NoContent();
    }


}