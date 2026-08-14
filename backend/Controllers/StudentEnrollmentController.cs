using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Controllers;

[ApiController]
[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
public class StudentEnrollmentController : ControllerBase
{
    private readonly IStudentEnrollmentService _service;

    public StudentEnrollmentController(IStudentEnrollmentService service)
    {
        _service = service;
    }

    [HttpGet("api/student-enrollments")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public async Task<IActionResult> GetAllEnrollments()
    {
        var list = await _service.GetAllEnrollmentsAsync();
        return Ok(list);
    }

    [HttpGet("api/student-enrollments/{id}")]
    public async Task<IActionResult> GetEnrollmentById(int id)
    {
        var item = await _service.GetEnrollmentByIdAsync(id);
        return Ok(item);
    }

    [HttpGet("api/student-enrollments/class/{classId}")]
    public async Task<IActionResult> GetByClassId(int classId)
    {
        var list = await _service.GetEnrollmentsByClassIdAsync(classId);
        return Ok(list);
    }

    [HttpGet("api/student-enrollments/student/{studentId}")]
    public async Task<IActionResult> GetByStudentId(int studentId)
    {
        var list = await _service.GetEnrollmentsByStudentIdAsync(studentId);
        return Ok(list);
    }

    [HttpPost("api/student-enrollments")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> CreateEnrollment([FromBody] StudentEnrollmentDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var created = await _service.CreateEnrollmentAsync(dto);
        return CreatedAtAction(nameof(GetEnrollmentById), new { id = created.Id }, created);
    }

    [HttpDelete("api/student-enrollments/{id}")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public async Task<IActionResult> DeleteEnrollment(int id)
    {
        var isDeleted = await _service.DeleteEnrollmentAsync(id);
        if (!isDeleted)
        {
            return NotFound(new { message = "Enrollment not found" });
        }
        return NoContent();
    }
}
