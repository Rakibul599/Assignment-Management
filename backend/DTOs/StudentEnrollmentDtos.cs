using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.DTOs;

public class StudentEnrollmentDto
{
    [Required]
    public int StudentId { get; set; }

    [Required]
    public int ClassId { get; set; }
}

public class StudentEnrollmentResponseDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public int ClassId { get; set; }
    public string ClassName { get; set; } = string.Empty;
}
