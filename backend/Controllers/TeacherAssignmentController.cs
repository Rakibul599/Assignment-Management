using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Controllers;

[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class TeacherAssignmentController : ControllerBase
{
    private readonly ITeacherAssignmentService _service;

    public TeacherAssignmentController(ITeacherAssignmentService service)
    {
        _service = service;
    }

    [HttpGet("api/teacher-assignments")]
    public async Task<IActionResult> GetAllTeacherAssignments()
    {
        var list = await _service.GetAllTeacherAssignmentsAsync();
        return Ok(list);
    }

    [HttpGet("api/teacher-assignments/{id}")]
    public async Task<IActionResult> GetTeacherAssignmentById(int id)
    {
        var item = await _service.GetTeacherAssignmentByIdAsync(id);
        return Ok(item);
    }

    [HttpGet("api/teacher-assignments/teacher/{teacherId}")]
    public async Task<IActionResult> GetByTeacherId(int teacherId)
    {
        var list = await _service.GetTeacherAssignmentsByTeacherIdAsync(teacherId);
        return Ok(list);
    }

    [HttpGet("api/teacher-assignments/class/{classId}")]
    public async Task<IActionResult> GetByClassId(int classId)
    {
        var list = await _service.GetTeacherAssignmentsByClassIdAsync(classId);
        return Ok(list);
    }

    [HttpPost("api/teacher-assignments")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> CreateTeacherAssignment([FromBody] TeacherAssignmentDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var created = await _service.CreateTeacherAssignmentAsync(dto);
        return CreatedAtAction(nameof(GetTeacherAssignmentById), new { id = created.Id }, created);
    }

    [HttpDelete("api/teacher-assignments/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> DeleteTeacherAssignment(int id)
    {
        var isDeleted = await _service.DeleteTeacherAssignmentAsync(id);
        if (!isDeleted)
        {
            return NotFound(new { message = "Teacher assignment not found" });
        }
        return NoContent();
    }
}
