namespace AssignmentManagement.Models;

public enum SubmissionStatus
{
    Submitted,
    UnderReview,
    Graded,
    ResubmissionRequested
}

public class Submission
{
    public int Id { get; set; }

    public int AssignmentId { get; set; }
    public Assignment? Assignment { get; set; }

    public int StudentId { get; set; }
    public User? Student { get; set; }

    public string AnswerText { get; set; } = string.Empty;
    public string? AttachmentUrl { get; set; }

    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public int? Marks { get; set; }
    public string? Feedback { get; set; }

    public SubmissionStatus Status { get; set; } = SubmissionStatus.Submitted;
}
