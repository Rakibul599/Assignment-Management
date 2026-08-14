using AssignmentManagement.DTOs;
using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.Services;
using Moq;
using Xunit;

namespace AssignmentManagement.Tests;

public class SubmissionServiceTests
{
    private readonly Mock<ISubmissionRepositories> _submissionRepoMock;
    private readonly Mock<IAssignmentRepositories> _assignmentRepoMock;
    private readonly Mock<IUserRepositories> _userRepoMock;
    private readonly SubmissionService _service;

    public SubmissionServiceTests()
    {
        _submissionRepoMock = new Mock<ISubmissionRepositories>();
        _assignmentRepoMock = new Mock<IAssignmentRepositories>();
        _userRepoMock = new Mock<IUserRepositories>();

        _service = new SubmissionService(
            _submissionRepoMock.Object,
            _assignmentRepoMock.Object,
            _userRepoMock.Object);
    }

    [Fact]
    public async Task CreateSubmissionAsync_WhenAssignmentUnpublished_ThrowsInvalidOperationException()
    {
        // Arrange
        int studentId = 1;
        var dto = new SubmissionCreateDto { AssignmentId = 10, AnswerText = "My answer" };

        _userRepoMock.Setup(r => r.GetUserByIdAsync(studentId))
            .ReturnsAsync(new User { Id = studentId, Name = "John", Role = UserRole.Student });

        _assignmentRepoMock.Setup(r => r.GetAssignmentByIdAsync(dto.AssignmentId))
            .ReturnsAsync(new Assignment { Id = dto.AssignmentId, IsPublished = false, Deadline = DateTime.UtcNow.AddDays(2) });

        // Act & Assert
        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _service.CreateSubmissionAsync(dto, studentId));
        Assert.Contains("unpublished", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task CreateSubmissionAsync_WhenDeadlinePassed_ThrowsInvalidOperationException()
    {
        // Arrange
        int studentId = 1;
        var dto = new SubmissionCreateDto { AssignmentId = 10, AnswerText = "Late answer" };

        _userRepoMock.Setup(r => r.GetUserByIdAsync(studentId))
            .ReturnsAsync(new User { Id = studentId, Name = "John", Role = UserRole.Student });

        _assignmentRepoMock.Setup(r => r.GetAssignmentByIdAsync(dto.AssignmentId))
            .ReturnsAsync(new Assignment { Id = dto.AssignmentId, IsPublished = true, Deadline = DateTime.UtcNow.AddHours(-1) });

        // Act & Assert
        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _service.CreateSubmissionAsync(dto, studentId));
        Assert.Contains("deadline", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task GradeSubmissionAsync_WhenMarksExceedMaxMarks_ThrowsInvalidOperationException()
    {
        // Arrange
        int submissionId = 5;
        var gradeDto = new SubmissionGradeDto
        {
            Marks = 105, // Max is 100
            Feedback = "Excellent",
            Status = SubmissionStatus.Graded
        };

        _submissionRepoMock.Setup(r => r.GetSubmissionByIdAsync(submissionId))
            .ReturnsAsync(new Submission { Id = submissionId, AssignmentId = 2 });

        _assignmentRepoMock.Setup(r => r.GetAssignmentByIdAsync(2))
            .ReturnsAsync(new Assignment { Id = 2, MaxMarks = 100 });

        // Act & Assert
        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _service.GradeSubmissionAsync(submissionId, gradeDto));
        Assert.Contains("cannot exceed", ex.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task GradeSubmissionAsync_WithValidMarks_ReturnsGradedSubmission()
    {
        // Arrange
        int submissionId = 5;
        var gradeDto = new SubmissionGradeDto
        {
            Marks = 95,
            Feedback = "Well done",
            Status = SubmissionStatus.Graded
        };

        _submissionRepoMock.Setup(r => r.GetSubmissionByIdAsync(submissionId))
            .ReturnsAsync(new Submission { Id = submissionId, AssignmentId = 2 });

        _assignmentRepoMock.Setup(r => r.GetAssignmentByIdAsync(2))
            .ReturnsAsync(new Assignment { Id = 2, MaxMarks = 100 });

        _submissionRepoMock.Setup(r => r.GradeSubmissionAsync(submissionId, 95, "Well done", SubmissionStatus.Graded))
            .ReturnsAsync(new Submission
            {
                Id = submissionId,
                AssignmentId = 2,
                Marks = 95,
                Feedback = "Well done",
                Status = SubmissionStatus.Graded
            });

        // Act
        var result = await _service.GradeSubmissionAsync(submissionId, gradeDto);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(95, result.Marks);
        Assert.Equal(SubmissionStatus.Graded, result.Status);
    }

    [Fact]
    public async Task GetSubmissionByIdAsync_WhenStudentViewsAnotherStudentSubmission_ThrowsUnauthorized()
    {
        // Arrange
        int targetSubId = 10;
        int currentStudentId = 2;
        int ownerStudentId = 5; // Different student

        _submissionRepoMock.Setup(r => r.GetSubmissionByIdAsync(targetSubId))
            .ReturnsAsync(new Submission { Id = targetSubId, StudentId = ownerStudentId });

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            _service.GetSubmissionByIdAsync(targetSubId, currentStudentId, "Student"));
    }
}
