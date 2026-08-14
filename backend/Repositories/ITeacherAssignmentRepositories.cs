using AssignmentManagement.Models;

namespace AssignmentManagement.Repositories;

public interface ITeacherAssignmentRepositories
{
    Task<IEnumerable<TeacherAssignment>> GetAllTeacherAssignmentsAsync();
    Task<TeacherAssignment> GetTeacherAssignmentByIdAsync(int id);
    Task<IEnumerable<TeacherAssignment>> GetTeacherAssignmentsByTeacherIdAsync(int teacherId);
    Task<IEnumerable<TeacherAssignment>> GetTeacherAssignmentsByClassIdAsync(int classId);
    Task<TeacherAssignment> CreateTeacherAssignmentAsync(TeacherAssignment teacherAssignment);
    Task<bool> DeleteTeacherAssignmentAsync(int id);
}
