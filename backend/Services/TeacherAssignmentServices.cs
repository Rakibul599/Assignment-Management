using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public class TeacherAssignmentService : ITeacherAssignmentService
{
    private readonly ITeacherAssignmentRepositories _repository;
    private readonly IUserRepositories _userRepository;
    private readonly IClassRepositories _classRepository;
    private readonly ISubjectRepositories _subjectRepository;

    public TeacherAssignmentService(
        ITeacherAssignmentRepositories repository,
        IUserRepositories userRepository,
        IClassRepositories classRepository,
        ISubjectRepositories subjectRepository)
    {
        _repository = repository;
        _userRepository = userRepository;
        _classRepository = classRepository;
        _subjectRepository = subjectRepository;
    }

    public async Task<IEnumerable<TeacherAssignmentResponseDto>> GetAllTeacherAssignmentsAsync()
    {
        var list = await _repository.GetAllTeacherAssignmentsAsync();
        return list.Select(MapToResponseDto);
    }

    public async Task<TeacherAssignmentResponseDto> GetTeacherAssignmentByIdAsync(int id)
    {
        var item = await _repository.GetTeacherAssignmentByIdAsync(id);
        return MapToResponseDto(item);
    }

    public async Task<IEnumerable<TeacherAssignmentResponseDto>> GetTeacherAssignmentsByTeacherIdAsync(int teacherId)
    {
        var list = await _repository.GetTeacherAssignmentsByTeacherIdAsync(teacherId);
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<TeacherAssignmentResponseDto>> GetTeacherAssignmentsByClassIdAsync(int classId)
    {
        var list = await _repository.GetTeacherAssignmentsByClassIdAsync(classId);
        return list.Select(MapToResponseDto);
    }

    public async Task<TeacherAssignmentResponseDto> CreateTeacherAssignmentAsync(TeacherAssignmentDto dto)
    {
        var teacher = await _userRepository.GetUserByIdAsync(dto.TeacherId);
        if (teacher == null)
        {
            throw new KeyNotFoundException($"Teacher with ID {dto.TeacherId} not found.");
        }
        if (teacher.Role != UserRole.Teacher && teacher.Role != UserRole.Admin)
        {
            throw new InvalidOperationException("User must have Teacher or Admin role.");
        }

        await _classRepository.GetClassByIdAsync(dto.ClassId);
        await _subjectRepository.GetSubjectByIdAsync(dto.SubjectId);

        var entity = new TeacherAssignment
        {
            TeacherId = dto.TeacherId,
            ClassId = dto.ClassId,
            SubjectId = dto.SubjectId
        };

        var created = await _repository.CreateTeacherAssignmentAsync(entity);
        return MapToResponseDto(created);
    }

    public async Task<bool> DeleteTeacherAssignmentAsync(int id)
    {
        return await _repository.DeleteTeacherAssignmentAsync(id);
    }

    private static TeacherAssignmentResponseDto MapToResponseDto(TeacherAssignment item)
    {
        return new TeacherAssignmentResponseDto
        {
            Id = item.Id,
            TeacherId = item.TeacherId,
            TeacherName = item.Teacher?.Name ?? string.Empty,
            ClassId = item.ClassId,
            ClassName = item.Class != null ? $"{item.Class.Name} ({item.Class.Section})" : string.Empty,
            SubjectId = item.SubjectId,
            SubjectName = item.Subject?.Name ?? string.Empty
        };
    }
}
