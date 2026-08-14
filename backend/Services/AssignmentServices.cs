using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public class AssignmentService : IAssignmentService
{
    private readonly IAssignmentRepositories _repository;
    private readonly IClassRepositories _classRepository;
    private readonly ISubjectRepositories _subjectRepository;

    public AssignmentService(
        IAssignmentRepositories repository,
        IClassRepositories classRepository,
        ISubjectRepositories subjectRepository)
    {
        _repository = repository;
        _classRepository = classRepository;
        _subjectRepository = subjectRepository;
    }

    public async Task<IEnumerable<AssignmentResponseDto>> GetAllAssignmentsAsync()
    {
        var list = await _repository.GetAllAssignmentsAsync();
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<AssignmentResponseDto>> GetAssignmentsByClassIdAsync(int classId, bool publishedOnly = false)
    {
        var list = await _repository.GetAssignmentsByClassIdAsync(classId, publishedOnly);
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<AssignmentResponseDto>> GetAssignmentsByTeacherIdAsync(int teacherId)
    {
        var list = await _repository.GetAssignmentsByTeacherIdAsync(teacherId);
        return list.Select(MapToResponseDto);
    }

    public async Task<AssignmentResponseDto> GetAssignmentByIdAsync(int id)
    {
        var item = await _repository.GetAssignmentByIdAsync(id);
        return MapToResponseDto(item);
    }

    public async Task<AssignmentResponseDto> CreateAssignmentAsync(AssignmentCreateDto dto, int teacherId)
    {
        await _classRepository.GetClassByIdAsync(dto.ClassId);
        await _subjectRepository.GetSubjectByIdAsync(dto.SubjectId);

        var entity = new Assignment
        {
            Title = dto.Title,
            Description = dto.Description,
            Deadline = dto.Deadline.ToUniversalTime(),
            MaxMarks = dto.MaxMarks,
            IsPublished = dto.IsPublished,
            ClassId = dto.ClassId,
            SubjectId = dto.SubjectId,
            TeacherId = teacherId,
            CreatedAt = DateTime.UtcNow
        };

        var created = await _repository.CreateAssignmentAsync(entity);
        return MapToResponseDto(created);
    }

    public async Task<AssignmentResponseDto> UpdateAssignmentAsync(int id, AssignmentUpdateDto dto)
    {
        await _classRepository.GetClassByIdAsync(dto.ClassId);
        await _subjectRepository.GetSubjectByIdAsync(dto.SubjectId);

        var entity = new Assignment
        {
            Title = dto.Title,
            Description = dto.Description,
            Deadline = dto.Deadline.ToUniversalTime(),
            MaxMarks = dto.MaxMarks,
            IsPublished = dto.IsPublished,
            ClassId = dto.ClassId,
            SubjectId = dto.SubjectId
        };

        var updated = await _repository.UpdateAssignmentAsync(id, entity);
        return MapToResponseDto(updated);
    }

    public async Task<AssignmentResponseDto> TogglePublishStatusAsync(int id)
    {
        var updated = await _repository.TogglePublishStatusAsync(id);
        return MapToResponseDto(updated);
    }

    public async Task<bool> DeleteAssignmentAsync(int id)
    {
        return await _repository.DeleteAssignmentAsync(id);
    }

    private static AssignmentResponseDto MapToResponseDto(Assignment item)
    {
        return new AssignmentResponseDto
        {
            Id = item.Id,
            Title = item.Title,
            Description = item.Description,
            Deadline = item.Deadline,
            MaxMarks = item.MaxMarks,
            IsPublished = item.IsPublished,
            ClassId = item.ClassId,
            ClassName = item.Class != null ? $"{item.Class.Name} ({item.Class.Section})" : string.Empty,
            SubjectId = item.SubjectId,
            SubjectName = item.Subject?.Name ?? string.Empty,
            TeacherId = item.TeacherId,
            TeacherName = item.Teacher?.Name ?? string.Empty,
            CreatedAt = item.CreatedAt
        };
    }
}
