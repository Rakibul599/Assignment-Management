using System.ComponentModel.DataAnnotations;

namespace AssignmentManagement.DTOs;

public class AssignmentCreateDto
{
    [Required]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    public DateTime Deadline { get; set; }

    public int MaxMarks { get; set; } = 100;

    public bool IsPublished { get; set; } = false;

    [Required]
    public int ClassId { get; set; }

    [Required]
    public int SubjectId { get; set; }
}

public class AssignmentUpdateDto
{
    [Required]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    [Required]
    public DateTime Deadline { get; set; }

    public int MaxMarks { get; set; } = 100;

    public bool IsPublished { get; set; }

    [Required]
    public int ClassId { get; set; }

    [Required]
    public int SubjectId { get; set; }
}

public class AssignmentResponseDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Deadline { get; set; }
    public int MaxMarks { get; set; }
    public bool IsPublished { get; set; }

    public int ClassId { get; set; }
    public string ClassName { get; set; } = string.Empty;

    public int SubjectId { get; set; }
    public string SubjectName { get; set; } = string.Empty;

    public int TeacherId { get; set; }
    public string TeacherName { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
