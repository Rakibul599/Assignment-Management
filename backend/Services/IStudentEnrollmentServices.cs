using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public interface IStudentEnrollmentService
{
    Task<IEnumerable<StudentEnrollmentResponseDto>> GetAllEnrollmentsAsync();
    Task<StudentEnrollmentResponseDto> GetEnrollmentByIdAsync(int id);
    Task<IEnumerable<StudentEnrollmentResponseDto>> GetEnrollmentsByClassIdAsync(int classId);
    Task<IEnumerable<StudentEnrollmentResponseDto>> GetEnrollmentsByStudentIdAsync(int studentId);
    Task<StudentEnrollmentResponseDto> CreateEnrollmentAsync(StudentEnrollmentDto dto);
    Task<bool> DeleteEnrollmentAsync(int id);
}
