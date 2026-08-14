using AssignmentManagement.Models;

namespace AssignmentManagement.Repositories;

public interface ISubjectRepositories
{
    Task<IEnumerable<Subject>> GetAllSubjectsAsync();
    Task<Subject> GetSubjectByIdAsync(int id);
    Task<Subject?> GetSubjectByCodeAsync(string code);
    Task<Subject> CreateSubjectAsync(Subject subject);
    Task<Subject> UpdateSubjectAsync(int id, Subject subject);
    Task<bool> DeleteSubjectAsync(int id);
}
