using AssignmentManagement.DTOs;
using AssignmentManagement.Models;

namespace AssignmentManagement.Services;

public interface ISubjectService
{
    Task<IEnumerable<SubjectResponseDto>> GetAllSubjectsAsync();
    Task<SubjectResponseDto> GetSubjectByIdAsync(int id);
    Task<SubjectResponseDto> CreateSubjectAsync(SubjectDto subjectDto);
    Task<SubjectResponseDto> UpdateSubjectAsync(int id, SubjectDto subjectDto);
    Task<bool> DeleteSubjectAsync(int id);
}
