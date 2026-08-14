using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public interface ISubmissionService
{
    Task<IEnumerable<SubmissionResponseDto>> GetAllSubmissionsAsync();
    Task<IEnumerable<SubmissionResponseDto>> GetSubmissionsByAssignmentIdAsync(int assignmentId);
    Task<IEnumerable<SubmissionResponseDto>> GetSubmissionsByStudentIdAsync(int studentId);
    Task<SubmissionResponseDto> GetSubmissionByIdAsync(int id, int currentUserId, string role);
    Task<SubmissionResponseDto> CreateSubmissionAsync(SubmissionCreateDto dto, int studentId);
    Task<SubmissionResponseDto> UpdateSubmissionAsync(int id, SubmissionUpdateDto dto, int studentId);
    Task<SubmissionResponseDto> GradeSubmissionAsync(int id, SubmissionGradeDto dto);
    Task<bool> DeleteSubmissionAsync(int id);
}
