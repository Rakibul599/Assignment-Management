using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;

namespace AssignmentManagement.Repositories;

public class AssignmentRepositories : IAssignmentRepositories
{
    private readonly AppDbContext _context;

    public AssignmentRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Assignment>> GetAllAssignmentsAsync()
    {
        return await _context.Assignments
            .Include(a => a.Class)
            .Include(a => a.Subject)
            .Include(a => a.Teacher)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<Assignment>> GetAssignmentsByClassIdAsync(int classId, bool publishedOnly = false)
    {
        var query = _context.Assignments
            .Include(a => a.Class)
            .Include(a => a.Subject)
            .Include(a => a.Teacher)
            .Where(a => a.ClassId == classId);

        if (publishedOnly)
        {
            query = query.Where(a => a.IsPublished);
        }

        return await query.OrderByDescending(a => a.Deadline).ToListAsync();
    }

    public async Task<IEnumerable<Assignment>> GetAssignmentsByTeacherIdAsync(int teacherId)
    {
        return await _context.Assignments
            .Include(a => a.Class)
            .Include(a => a.Subject)
            .Include(a => a.Teacher)
            .Where(a => a.TeacherId == teacherId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();
    }

    public async Task<Assignment> GetAssignmentByIdAsync(int id)
    {
        var assignment = await _context.Assignments
            .Include(a => a.Class)
            .Include(a => a.Subject)
            .Include(a => a.Teacher)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (assignment == null)
        {
            throw new KeyNotFoundException($"Assignment with ID {id} not found.");
        }
        return assignment;
    }

    public async Task<Assignment> CreateAssignmentAsync(Assignment assignment)
    {
        _context.Assignments.Add(assignment);
        await _context.SaveChangesAsync();
        return await GetAssignmentByIdAsync(assignment.Id);
    }

    public async Task<Assignment> UpdateAssignmentAsync(int id, Assignment assignment)
    {
        var existingAssignment = await _context.Assignments.FindAsync(id);
        if (existingAssignment == null)
        {
            throw new KeyNotFoundException($"Assignment with ID {id} not found.");
        }

        existingAssignment.Title = assignment.Title;
        existingAssignment.Description = assignment.Description;
        existingAssignment.Deadline = assignment.Deadline;
        existingAssignment.MaxMarks = assignment.MaxMarks;
        existingAssignment.IsPublished = assignment.IsPublished;
        existingAssignment.ClassId = assignment.ClassId;
        existingAssignment.SubjectId = assignment.SubjectId;

        await _context.SaveChangesAsync();
        return await GetAssignmentByIdAsync(id);
    }

    public async Task<Assignment> TogglePublishStatusAsync(int id)
    {
        var existingAssignment = await _context.Assignments.FindAsync(id);
        if (existingAssignment == null)
        {
            throw new KeyNotFoundException($"Assignment with ID {id} not found.");
        }

        existingAssignment.IsPublished = !existingAssignment.IsPublished;
        await _context.SaveChangesAsync();
        return await GetAssignmentByIdAsync(id);
    }

    public async Task<bool> DeleteAssignmentAsync(int id)
    {
        var assignment = await _context.Assignments.FindAsync(id);
        if (assignment == null)
        {
            throw new KeyNotFoundException($"Assignment with ID {id} not found.");
        }

        _context.Assignments.Remove(assignment);
        await _context.SaveChangesAsync();
        return true;
    }
}
