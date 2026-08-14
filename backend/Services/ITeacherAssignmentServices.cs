using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public interface ITeacherAssignmentService
{
    Task<IEnumerable<TeacherAssignmentResponseDto>> GetAllTeacherAssignmentsAsync();
    Task<TeacherAssignmentResponseDto> GetTeacherAssignmentByIdAsync(int id);
    Task<IEnumerable<TeacherAssignmentResponseDto>> GetTeacherAssignmentsByTeacherIdAsync(int teacherId);
    Task<IEnumerable<TeacherAssignmentResponseDto>> GetTeacherAssignmentsByClassIdAsync(int classId);
    Task<TeacherAssignmentResponseDto> CreateTeacherAssignmentAsync(TeacherAssignmentDto dto);
    Task<bool> DeleteTeacherAssignmentAsync(int id);
}
