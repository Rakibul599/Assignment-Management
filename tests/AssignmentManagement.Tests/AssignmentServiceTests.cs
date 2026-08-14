using AssignmentManagement.DTOs;
using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.Services;
using Moq;
using Xunit;

namespace AssignmentManagement.Tests;

public class AssignmentServiceTests
{
    private readonly Mock<IAssignmentRepositories> _assignmentRepoMock;
    private readonly Mock<IClassRepositories> _classRepoMock;
    private readonly Mock<ISubjectRepositories> _subjectRepoMock;
    private readonly AssignmentService _service;

    public AssignmentServiceTests()
    {
        _assignmentRepoMock = new Mock<IAssignmentRepositories>();
        _classRepoMock = new Mock<IClassRepositories>();
        _subjectRepoMock = new Mock<ISubjectRepositories>();

        _service = new AssignmentService(
            _assignmentRepoMock.Object,
            _classRepoMock.Object,
            _subjectRepoMock.Object);
    }

    [Fact]
    public async Task CreateAssignmentAsync_ValidInputs_CreatesAndReturnsAssignment()
    {
        // Arrange
        int teacherId = 3;
        var dto = new AssignmentCreateDto
        {
            Title = "Midterm Essay",
            Description = "Write 500 words on AI",
            Deadline = DateTime.UtcNow.AddDays(7),
            MaxMarks = 100,
            IsPublished = true,
            ClassId = 1,
            SubjectId = 2
        };

        _classRepoMock.Setup(c => c.GetClassByIdAsync(1))
            .ReturnsAsync(new Class { Id = 1, Name = "Grade 10", Section = "A" });

        _subjectRepoMock.Setup(s => s.GetSubjectByIdAsync(2))
            .ReturnsAsync(new Subject { Id = 2, Name = "Computer Science" });

        _assignmentRepoMock.Setup(a => a.CreateAssignmentAsync(It.IsAny<Assignment>()))
            .ReturnsAsync((Assignment entity) =>
            {
                entity.Id = 101;
                return entity;
            });

        // Act
        var result = await _service.CreateAssignmentAsync(dto, teacherId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(101, result.Id);
        Assert.Equal("Midterm Essay", result.Title);
        Assert.Equal(100, result.MaxMarks);
        Assert.True(result.IsPublished);
    }

    [Fact]
    public async Task TogglePublishStatusAsync_TogglesAndReturnsDto()
    {
        // Arrange
        int assignmentId = 10;
        _assignmentRepoMock.Setup(a => a.TogglePublishStatusAsync(assignmentId))
            .ReturnsAsync(new Assignment
            {
                Id = assignmentId,
                Title = "Quiz 1",
                IsPublished = true
            });

        // Act
        var result = await _service.TogglePublishStatusAsync(assignmentId);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.IsPublished);
    }
}
