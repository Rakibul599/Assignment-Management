using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;

namespace AssignmentManagement.Repositories;

public class SubmissionRepositories : ISubmissionRepositories
{
    private readonly AppDbContext _context;

    public SubmissionRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Submission>> GetAllSubmissionsAsync()
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Submission>> GetSubmissionsByAssignmentIdAsync(int assignmentId)
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .Where(s => s.AssignmentId == assignmentId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Submission>> GetSubmissionsByStudentIdAsync(int studentId)
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .Where(s => s.StudentId == studentId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();
    }

    public async Task<Submission> GetSubmissionByIdAsync(int id)
    {
        var submission = await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (submission == null)
        {
            throw new KeyNotFoundException($"Submission with ID {id} not found.");
        }
        return submission;
    }

    public async Task<Submission?> GetSubmissionByAssignmentAndStudentAsync(int assignmentId, int studentId)
    {
        return await _context.Submissions
            .Include(s => s.Assignment)
            .Include(s => s.Student)
            .FirstOrDefaultAsync(s => s.AssignmentId == assignmentId && s.StudentId == studentId);
    }

    public async Task<Submission> CreateSubmissionAsync(Submission submission)
    {
        _context.Submissions.Add(submission);
        await _context.SaveChangesAsync();
        return await GetSubmissionByIdAsync(submission.Id);
    }

    public async Task<Submission> UpdateSubmissionAsync(int id, Submission submission)
    {
        var existingSubmission = await _context.Submissions.FindAsync(id);
        if (existingSubmission == null)
        {
            throw new KeyNotFoundException($"Submission with ID {id} not found.");
        }

        existingSubmission.AnswerText = submission.AnswerText;
        existingSubmission.AttachmentUrl = submission.AttachmentUrl;
        existingSubmission.UpdatedAt = DateTime.UtcNow;
        existingSubmission.Status = SubmissionStatus.Submitted;

        await _context.SaveChangesAsync();
        return await GetSubmissionByIdAsync(id);
    }

    public async Task<Submission> GradeSubmissionAsync(int id, int marks, string? feedback, SubmissionStatus status)
    {
        var existingSubmission = await _context.Submissions.FindAsync(id);
        if (existingSubmission == null)
        {
            throw new KeyNotFoundException($"Submission with ID {id} not found.");
        }

        existingSubmission.Marks = marks;
        existingSubmission.Feedback = feedback;
        existingSubmission.Status = status;

        await _context.SaveChangesAsync();
        return await GetSubmissionByIdAsync(id);
    }

    public async Task<bool> DeleteSubmissionAsync(int id)
    {
        var submission = await _context.Submissions.FindAsync(id);
        if (submission == null)
        {
            throw new KeyNotFoundException($"Submission with ID {id} not found.");
        }

        _context.Submissions.Remove(submission);
        await _context.SaveChangesAsync();
        return true;
    }
}
