using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;

namespace AssignmentManagement.Services;

public class SubmissionService : ISubmissionService
{
    private readonly ISubmissionRepositories _repository;
    private readonly IAssignmentRepositories _assignmentRepository;
    private readonly IUserRepositories _userRepository;

    public SubmissionService(
        ISubmissionRepositories repository,
        IAssignmentRepositories assignmentRepository,
        IUserRepositories userRepository)
    {
        _repository = repository;
        _assignmentRepository = assignmentRepository;
        _userRepository = userRepository;
    }

    public async Task<IEnumerable<SubmissionResponseDto>> GetAllSubmissionsAsync()
    {
        var list = await _repository.GetAllSubmissionsAsync();
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<SubmissionResponseDto>> GetSubmissionsByAssignmentIdAsync(int assignmentId)
    {
        var list = await _repository.GetSubmissionsByAssignmentIdAsync(assignmentId);
        return list.Select(MapToResponseDto);
    }

    public async Task<IEnumerable<SubmissionResponseDto>> GetSubmissionsByStudentIdAsync(int studentId)
    {
        var list = await _repository.GetSubmissionsByStudentIdAsync(studentId);
        return list.Select(MapToResponseDto);
    }

    public async Task<SubmissionResponseDto> GetSubmissionByIdAsync(int id, int currentUserId, string role)
    {
        var item = await _repository.GetSubmissionByIdAsync(id);
        if (role == "Student" && item.StudentId != currentUserId)
        {
            throw new UnauthorizedAccessException("You are not allowed to view another student's submission.");
        }
        return MapToResponseDto(item);
    }

    public async Task<SubmissionResponseDto> CreateSubmissionAsync(SubmissionCreateDto dto, int studentId)
    {
        var student = await _userRepository.GetUserByIdAsync(studentId);
        if (student == null)
        {
            throw new KeyNotFoundException($"Student with ID {studentId} not found.");
        }

        var assignment = await _assignmentRepository.GetAssignmentByIdAsync(dto.AssignmentId);
        if (!assignment.IsPublished)
        {
            throw new InvalidOperationException("Cannot submit to an unpublished assignment.");
        }

        if (DateTime.UtcNow > assignment.Deadline)
        {
            throw new InvalidOperationException("Submission deadline has already passed.");
        }

        var existing = await _repository.GetSubmissionByAssignmentAndStudentAsync(dto.AssignmentId, studentId);
        if (existing != null)
        {
            throw new InvalidOperationException("You have already submitted an answer for this assignment. Use the update endpoint if you want to edit it.");
        }

        var entity = new Submission
        {
            AssignmentId = dto.AssignmentId,
            StudentId = studentId,
            AnswerText = dto.AnswerText,
            AttachmentUrl = dto.AttachmentUrl,
            SubmittedAt = DateTime.UtcNow,
            Status = SubmissionStatus.Submitted
        };

        var created = await _repository.CreateSubmissionAsync(entity);
        return MapToResponseDto(created);
    }

    public async Task<SubmissionResponseDto> UpdateSubmissionAsync(int id, SubmissionUpdateDto dto, int studentId)
    {
        var existing = await _repository.GetSubmissionByIdAsync(id);
        if (existing.StudentId != studentId)
        {
            throw new UnauthorizedAccessException("You can only edit your own submissions.");
        }

        var assignment = await _assignmentRepository.GetAssignmentByIdAsync(existing.AssignmentId);
        if (DateTime.UtcNow > assignment.Deadline)
        {
            throw new InvalidOperationException("Deadline has passed. Updates are no longer allowed.");
        }

        if (existing.Status == SubmissionStatus.Graded)
        {
            throw new InvalidOperationException("Cannot update a submission that has already been graded.");
        }

        var entity = new Submission
        {
            AnswerText = dto.AnswerText,
            AttachmentUrl = dto.AttachmentUrl
        };

        var updated = await _repository.UpdateSubmissionAsync(id, entity);
        return MapToResponseDto(updated);
    }

    public async Task<SubmissionResponseDto> GradeSubmissionAsync(int id, SubmissionGradeDto dto)
    {
        var existing = await _repository.GetSubmissionByIdAsync(id);
        var assignment = await _assignmentRepository.GetAssignmentByIdAsync(existing.AssignmentId);

        if (dto.Marks > assignment.MaxMarks)
        {
            throw new InvalidOperationException($"Marks cannot exceed the maximum allowed marks ({assignment.MaxMarks}).");
        }

        var graded = await _repository.GradeSubmissionAsync(id, dto.Marks, dto.Feedback, dto.Status);
        return MapToResponseDto(graded);
    }

    public async Task<bool> DeleteSubmissionAsync(int id)
    {
        return await _repository.DeleteSubmissionAsync(id);
    }

    private static SubmissionResponseDto MapToResponseDto(Submission item)
    {
        return new SubmissionResponseDto
        {
            Id = item.Id,
            AssignmentId = item.AssignmentId,
            AssignmentTitle = item.Assignment?.Title ?? string.Empty,
            StudentId = item.StudentId,
            StudentName = item.Student?.Name ?? string.Empty,
            StudentEmail = item.Student?.Email ?? string.Empty,
            AnswerText = item.AnswerText,
            AttachmentUrl = item.AttachmentUrl,
            SubmittedAt = item.SubmittedAt,
            UpdatedAt = item.UpdatedAt,
            Marks = item.Marks,
            Feedback = item.Feedback,
            Status = item.Status
        };
    }
}
