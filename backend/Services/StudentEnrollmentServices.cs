using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public class StudentEnrollmentService : IStudentEnrollmentService
{
    private readonly IStudentEnrollmentRepositories _repository;
    private readonly IUserRepositories _userRepository;
    private readonly IClassRepositories _classRepository;

    public StudentEnrollmentService(
        IStudentEnrollmentRepositories repository,
        IUserRepositories userRepository,
        IClassRepositories classRepository)
    {
        _repository = repository;
        _userRepository = userRepository;
        _classRepository = classRepository;
    }

    public async Task<IEnumerable<StudentEnrollmentResponseDto>> GetAllEnrollmentsAsync()
    {
        var list = await _repository.GetAllEnrollmentsAsync();
        return list.Select(MapToResponseDto);
    }

    public async Task<StudentEnrollmentResponseDto> GetEnrollmentByIdAsync(int id)
    {
        var item = await _repository.GetEnrollmentByIdAsync(id);
        return MapToResponseDto(item);
    }

    public async Task<IEnumerable<StudentEnrollmentResponseDto>> GetEnrollmentsByClassIdAsync(int classId)
    {
        var list = await _repository.GetEnrollmentsByClassIdAsync(classId);
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<StudentEnrollmentResponseDto>> GetEnrollmentsByStudentIdAsync(int studentId)
    {
        var list = await _repository.GetEnrollmentsByStudentIdAsync(studentId);
        return list.Select(MapToResponseDto);
    }

    public async Task<StudentEnrollmentResponseDto> CreateEnrollmentAsync(StudentEnrollmentDto dto)
    {
        var student = await _userRepository.GetUserByIdAsync(dto.StudentId);
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {dto.StudentId} not found.");
        }

        await _classRepository.GetClassByIdAsync(dto.ClassId);

        var existing = await _repository.GetEnrollmentByStudentAndClassAsync(dto.StudentId, dto.ClassId);
        if (existing != null)
        {
            throw new InvalidOperationException("Student is already enrolled in this class.");
        }

        var entity = new StudentEnrollment
        {
            StudentId = dto.StudentId,
            ClassId = dto.ClassId
        };

        var created = await _repository.CreateEnrollmentAsync(entity);
        return MapToResponseDto(created);
    }

    public async Task<bool> DeleteEnrollmentAsync(int id)
    {
        return await _repository.DeleteEnrollmentAsync(id);
    }

    private static StudentEnrollmentResponseDto MapToResponseDto(StudentEnrollment item)
    {
        return new StudentEnrollmentResponseDto
        {
            Id = item.Id,
            StudentId = item.StudentId,
            StudentName = item.Student?.Name ?? string.Empty,
            StudentEmail = item.Student?.Email ?? string.Empty,
            ClassId = item.ClassId,
            ClassName = item.Class != null ? $"{item.Class.Name} ({item.Class.Section})" : string.Empty
        };
    }
}
