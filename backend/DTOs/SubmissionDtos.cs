using System.ComponentModel.DataAnnotations;
using AssignmentManagement.Models;

namespace AssignmentManagement.DTOs;

public class SubmissionCreateDto
{
    [Required]
    public int AssignmentId { get; set; }

    [Required]
    public string AnswerText { get; set; } = string.Empty;

    public string? AttachmentUrl { get; set; }
}

public class SubmissionUpdateDto
{
    [Required]
    public string AnswerText { get; set; } = string.Empty;

    public string? AttachmentUrl { get; set; }
}

public class SubmissionGradeDto
{
    [Required]
    [Range(0, 1000)]
    public int Marks { get; set; }

    public string? Feedback { get; set; }

    public SubmissionStatus Status { get; set; } = SubmissionStatus.Graded;
}

public class SubmissionResponseDto
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public string AssignmentTitle { get; set; } = string.Empty;
    public int StudentId { get; set; }
    public string StudentName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public string AnswerText { get; set; } = string.Empty;
    public string? AttachmentUrl { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int? Marks { get; set; }
    public string? Feedback { get; set; }
    public SubmissionStatus Status { get; set; }
}
