using Microsoft.AspNetCore.Mvc;
using AssignmentManagement.Services;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Controllers;
public class AuthController : ControllerBase
{   
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("api/auth/login")]
    public async Task<IActionResult> Login([FromBody] AuthRequestDto loginDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var token = await _authService.AuthenticateAsync(loginDto.Email, loginDto.Password);
        if (token == null)
        {
            return Unauthorized(new { message = "Invalid email or password" });
        }

        return Ok(new { Token = token });
    }
}