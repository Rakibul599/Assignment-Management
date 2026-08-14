using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Controllers;

[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class AssignmentController : ControllerBase
{
    private readonly IAssignmentService _assignmentService;

    public AssignmentController(IAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    [HttpGet("api/assignments")]
    public async Task<IActionResult> GetAllAssignments()
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var assignments = await _assignmentService.GetAllAssignmentsAsync();

        if (role == "Student")
        {
            assignments = assignments.Where(a => a.IsPublished);
        }

        return Ok(assignments);
    }

    [HttpGet("api/assignments/{id}")]
    public async Task<IActionResult> GetAssignmentById(int id)
    {
        var assignment = await _assignmentService.GetAssignmentByIdAsync(id);
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        if (role == "Student" && !assignment.IsPublished)
        {
            return NotFound(new { message = "Assignment not found or not published yet." });
        }

        return Ok(assignment);
    }

    [HttpGet("api/assignments/class/{classId}")]
    public async Task<IActionResult> GetAssignmentsByClass(int classId)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        bool publishedOnly = (role == "Student");

        var assignments = await _assignmentService.GetAssignmentsByClassIdAsync(classId, publishedOnly);
        return Ok(assignments);
    }

    [HttpGet("api/assignments/teacher/{teacherId}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetAssignmentsByTeacher(int teacherId)
    {
        var assignments = await _assignmentService.GetAssignmentsByTeacherIdAsync(teacherId);
        return Ok(assignments);
    }

    [HttpPost("api/assignments")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> CreateAssignment([FromBody] AssignmentCreateDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        int teacherId = int.TryParse(userIdClaim, out var id) ? id : 0;

        var created = await _assignmentService.CreateAssignmentAsync(dto, teacherId);
        return CreatedAtAction(nameof(GetAssignmentById), new { id = created.Id }, created);
    }

    [HttpPut("api/assignments/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> UpdateAssignment(int id, [FromBody] AssignmentUpdateDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var updated = await _assignmentService.UpdateAssignmentAsync(id, dto);
        return Ok(updated);
    }

    [HttpPatch("api/assignments/{id}/publish")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> TogglePublish(int id)
    {
        var updated = await _assignmentService.TogglePublishStatusAsync(id);
        return Ok(updated);
    }

    [HttpDelete("api/assignments/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> DeleteAssignment(int id)
    {
        var isDeleted = await _assignmentService.DeleteAssignmentAsync(id);
        if (!isDeleted)
        {
            return NotFound(new { message = "Assignment not found" });
        }
        return NoContent();
    }
}
