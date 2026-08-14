using AssignmentManagement.Models;

namespace AssignmentManagement.Repositories;

public interface ISubmissionRepositories
{
    Task<IEnumerable<Submission>> GetAllSubmissionsAsync();
    Task<IEnumerable<Submission>> GetSubmissionsByAssignmentIdAsync(int assignmentId);
    Task<IEnumerable<Submission>> GetSubmissionsByStudentIdAsync(int studentId);
    Task<Submission> GetSubmissionByIdAsync(int id);
    Task<Submission?> GetSubmissionByAssignmentAndStudentAsync(int assignmentId, int studentId);
    Task<Submission> CreateSubmissionAsync(Submission submission);
    Task<Submission> UpdateSubmissionAsync(int id, Submission submission);
    Task<Submission> GradeSubmissionAsync(int id, int marks, string? feedback, SubmissionStatus status);
    Task<bool> DeleteSubmissionAsync(int id);
}
