namespace AssignmentManagement.Models;

public class Assignment
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime Deadline { get; set; }
    public int MaxMarks { get; set; } = 100;
    public bool IsPublished { get; set; } = false;

    public int ClassId { get; set; }
    public Class? Class { get; set; }

    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }

    public int TeacherId { get; set; }
    public User? Teacher { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
