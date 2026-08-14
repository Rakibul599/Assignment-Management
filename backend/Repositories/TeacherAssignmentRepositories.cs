using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;

namespace AssignmentManagement.Repositories;

public class TeacherAssignmentRepositories : ITeacherAssignmentRepositories
{
    private readonly AppDbContext _context;

    public TeacherAssignmentRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TeacherAssignment>> GetAllTeacherAssignmentsAsync()
    {
        return await _context.TeacherAssignments
            .Include(t => t.Teacher)
            .Include(t => t.Class)
            .Include(t => t.Subject)
            .ToListAsync();
    }

    public async Task<TeacherAssignment> GetTeacherAssignmentByIdAsync(int id)
    {
        var item = await _context.TeacherAssignments
            .Include(t => t.Teacher)
            .Include(t => t.Class)
            .Include(t => t.Subject)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (item == null)
        {
            throw new KeyNotFoundException($"Teacher Assignment with ID {id} not found.");
        }
        return item;
    }

    public async Task<IEnumerable<TeacherAssignment>> GetTeacherAssignmentsByTeacherIdAsync(int teacherId)
    {
        return await _context.TeacherAssignments
            .Include(t => t.Teacher)
            .Include(t => t.Class)
            .Include(t => t.Subject)
            .Where(t => t.TeacherId == teacherId)
            .ToListAsync();
    }

    public async Task<IEnumerable<TeacherAssignment>> GetTeacherAssignmentsByClassIdAsync(int classId)
    {
        return await _context.TeacherAssignments
            .Include(t => t.Teacher)
            .Include(t => t.Class)
            .Include(t => t.Subject)
            .Where(t => t.ClassId == classId)
            .ToListAsync();
    }

    public async Task<TeacherAssignment> CreateTeacherAssignmentAsync(TeacherAssignment teacherAssignment)
    {
        _context.TeacherAssignments.Add(teacherAssignment);
        await _context.SaveChangesAsync();
        return await GetTeacherAssignmentByIdAsync(teacherAssignment.Id);
    }

    public async Task<bool> DeleteTeacherAssignmentAsync(int id)
    {
        var item = await _context.TeacherAssignments.FindAsync(id);
        if (item == null)
        {
            throw new KeyNotFoundException($"Teacher Assignment with ID {id} not found.");
        }

        _context.TeacherAssignments.Remove(item);
        await _context.SaveChangesAsync();
        return true;
    }
}
