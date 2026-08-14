using AssignmentManagement.Models;

namespace AssignmentManagement.Repositories;

public interface IAssignmentRepositories
{
    Task<IEnumerable<Assignment>> GetAllAssignmentsAsync();
    Task<IEnumerable<Assignment>> GetAssignmentsByClassIdAsync(int classId, bool publishedOnly = false);
    Task<IEnumerable<Assignment>> GetAssignmentsByTeacherIdAsync(int teacherId);
    Task<Assignment> GetAssignmentByIdAsync(int id);
    Task<Assignment> CreateAssignmentAsync(Assignment assignment);
    Task<Assignment> UpdateAssignmentAsync(int id, Assignment assignment);
    Task<Assignment> TogglePublishStatusAsync(int id);
    Task<bool> DeleteAssignmentAsync(int id);
}
