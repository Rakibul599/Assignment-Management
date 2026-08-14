using System.ComponentModel.DataAnnotations;

public class AuthRequestDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; }

    [Required]
    public string Password { get; set; }
}
public class AuthResponseDto
{
    public string Token { get; set; }
}