using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.DTOs;

public class TeacherAssignmentDto
{
    [Required]
    public int TeacherId { get; set; }

    [Required]
    public int ClassId { get; set; }

    [Required]
    public int SubjectId { get; set; }
}

public class TeacherAssignmentResponseDto
{
    public int Id { get; set; }
    public int TeacherId { get; set; }
    public string TeacherName { get; set; } = string.Empty;
    public int ClassId { get; set; }
    public string ClassName { get; set; } = string.Empty;
    public int SubjectId { get; set; }
    public string SubjectName { get; set; } = string.Empty;
}
