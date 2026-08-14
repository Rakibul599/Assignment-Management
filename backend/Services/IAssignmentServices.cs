using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public interface IAssignmentService
{
    Task<IEnumerable<AssignmentResponseDto>> GetAllAssignmentsAsync();
    Task<IEnumerable<AssignmentResponseDto>> GetAssignmentsByClassIdAsync(int classId, bool publishedOnly = false);
    Task<IEnumerable<AssignmentResponseDto>> GetAssignmentsByTeacherIdAsync(int teacherId);
    Task<AssignmentResponseDto> GetAssignmentByIdAsync(int id);
    Task<AssignmentResponseDto> CreateAssignmentAsync(AssignmentCreateDto dto, int teacherId);
    Task<AssignmentResponseDto> UpdateAssignmentAsync(int id, AssignmentUpdateDto dto);
    Task<AssignmentResponseDto> TogglePublishStatusAsync(int id);
    Task<bool> DeleteAssignmentAsync(int id);
}
