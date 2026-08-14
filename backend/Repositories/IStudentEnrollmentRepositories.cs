using AssignmentManagement.Models;

namespace AssignmentManagement.Repositories;

public interface IStudentEnrollmentRepositories
{
    Task<IEnumerable<StudentEnrollment>> GetAllEnrollmentsAsync();
    Task<StudentEnrollment> GetEnrollmentByIdAsync(int id);
    Task<IEnumerable<StudentEnrollment>> GetEnrollmentsByClassIdAsync(int classId);
    Task<IEnumerable<StudentEnrollment>> GetEnrollmentsByStudentIdAsync(int studentId);
    Task<StudentEnrollment?> GetEnrollmentByStudentAndClassAsync(int studentId, int classId);
    Task<StudentEnrollment> CreateEnrollmentAsync(StudentEnrollment enrollment);
    Task<bool> DeleteEnrollmentAsync(int id);
}
