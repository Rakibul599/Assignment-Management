using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Controllers;

[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class SubmissionController : ControllerBase
{
    private readonly ISubmissionService _submissionService;

    public SubmissionController(ISubmissionService submissionService)
    {
        _submissionService = submissionService;
    }

    [HttpGet("api/submissions")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> GetAllSubmissions()
    {
        var list = await _submissionService.GetAllSubmissionsAsync();
        return Ok(list);
    }

    [HttpGet("api/submissions/assignment/{assignmentId}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetByAssignmentId(int assignmentId)
    {
        var list = await _submissionService.GetSubmissionsByAssignmentIdAsync(assignmentId);
        return Ok(list);
    }

    [HttpGet("api/submissions/my-submissions")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student")]
    public async Task<IActionResult> GetMySubmissions()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Invalid token claims." });
        }

        var list = await _submissionService.GetSubmissionsByStudentIdAsync(studentId);
        return Ok(list);
    }

    [HttpGet("api/submissions/{id}")]
    public async Task<IActionResult> GetSubmissionById(int id)
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        int currentUserId = int.TryParse(userIdClaim, out var uid) ? uid : 0;
        var role = User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;

        var item = await _submissionService.GetSubmissionByIdAsync(id, currentUserId, role);
        return Ok(item);
    }

    [HttpPost("api/submissions")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student")]
    public async Task<IActionResult> CreateSubmission([FromBody] SubmissionCreateDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Invalid token claims." });
        }

        var created = await _submissionService.CreateSubmissionAsync(dto, studentId);
        return CreatedAtAction(nameof(GetSubmissionById), new { id = created.Id }, created);
    }

    [HttpPut("api/submissions/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student")]
    public async Task<IActionResult> UpdateSubmission(int id, [FromBody] SubmissionUpdateDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out var studentId))
        {
            return Unauthorized(new { message = "Invalid token claims." });
        }

        var updated = await _submissionService.UpdateSubmissionAsync(id, dto, studentId);
        return Ok(updated);
    }

    [HttpPut("api/submissions/{id}/grade")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> GradeSubmission(int id, [FromBody] SubmissionGradeDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var graded = await _submissionService.GradeSubmissionAsync(id, dto);
        return Ok(graded);
    }

    [HttpDelete("api/submissions/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> DeleteSubmission(int id)
    {
        var isDeleted = await _submissionService.DeleteSubmissionAsync(id);
        if (!isDeleted)
        {
            return NotFound(new { message = "Submission not found" });
        }
        return NoContent();
    }
}
