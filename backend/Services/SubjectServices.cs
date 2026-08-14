using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public class SubjectService : ISubjectService
{
    private readonly ISubjectRepositories _subjectRepository;

    public SubjectService(ISubjectRepositories subjectRepository)
    {
        _subjectRepository = subjectRepository;
    }

    public async Task<IEnumerable<SubjectResponseDto>> GetAllSubjectsAsync()
    {
        var subjects = await _subjectRepository.GetAllSubjectsAsync();
        return subjects.Select(s => new SubjectResponseDto
        {
            Id = s.Id,
            Name = s.Name,
            Code = s.Code,
            Description = s.Description
        });
    }

    public async Task<SubjectResponseDto> GetSubjectByIdAsync(int id)
    {
        var s = await _subjectRepository.GetSubjectByIdAsync(id);
        return new SubjectResponseDto
        {
            Id = s.Id,
            Name = s.Name,
            Code = s.Code,
            Description = s.Description
        };
    }

    public async Task<SubjectResponseDto> CreateSubjectAsync(SubjectDto subjectDto)
    {
        var existing = await _subjectRepository.GetSubjectByCodeAsync(subjectDto.Code);
        if (existing != null)
        {
            throw new InvalidOperationException($"Subject with code '{subjectDto.Code}' already exists.");
        }

        var subject = new Subject
        {
            Name = subjectDto.Name,
            Code = subjectDto.Code,
            Description = subjectDto.Description
        };

        var created = await _subjectRepository.CreateSubjectAsync(subject);
        return new SubjectResponseDto
        {
            Id = created.Id,
            Name = created.Name,
            Code = created.Code,
            Description = created.Description
        };
    }

    public async Task<SubjectResponseDto> UpdateSubjectAsync(int id, SubjectDto subjectDto)
    {
        var existingCode = await _subjectRepository.GetSubjectByCodeAsync(subjectDto.Code);
        if (existingCode != null && existingCode.Id != id)
        {
            throw new InvalidOperationException($"Subject with code '{subjectDto.Code}' already in use.");
        }

        var subject = new Subject
        {
            Name = subjectDto.Name,
            Code = subjectDto.Code,
            Description = subjectDto.Description
        };

        var updated = await _subjectRepository.UpdateSubjectAsync(id, subject);
        return new SubjectResponseDto
        {
            Id = updated.Id,
            Name = updated.Name,
            Code = updated.Code,
            Description = updated.Description
        };
    }

    public async Task<bool> DeleteSubjectAsync(int id)
    {
        return await _subjectRepository.DeleteSubjectAsync(id);
    }
}
