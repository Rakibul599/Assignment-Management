using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;

namespace AssignmentManagement.Repositories;

public class StudentEnrollmentRepositories : IStudentEnrollmentRepositories
{
    private readonly AppDbContext _context;

    public StudentEnrollmentRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<StudentEnrollment>> GetAllEnrollmentsAsync()
    {
        return await _context.StudentEnrollments
            .Include(e => e.Student)
            .Include(e => e.Class)
            .ToListAsync();
    }

    public async Task<StudentEnrollment> GetEnrollmentByIdAsync(int id)
    {
        var enrollment = await _context.StudentEnrollments
            .Include(e => e.Student)
            .Include(e => e.Class)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (enrollment == null)
        {
            throw new KeyNotFoundException($"Enrollment with ID {id} not found.");
        }
        return enrollment;
    }

    public async Task<IEnumerable<StudentEnrollment>> GetEnrollmentsByClassIdAsync(int classId)
    {
        return await _context.StudentEnrollments
            .Include(e => e.Student)
            .Include(e => e.Class)
            .Where(e => e.ClassId == classId)
            .ToListAsync();
    }

    public async Task<IEnumerable<StudentEnrollment>> GetEnrollmentsByStudentIdAsync(int studentId)
    {
        return await _context.StudentEnrollments
            .Include(e => e.Student)
            .Include(e => e.Class)
            .Where(e => e.StudentId == studentId)
            .ToListAsync();
    }

    public async Task<StudentEnrollment?> GetEnrollmentByStudentAndClassAsync(int studentId, int classId)
    {
        return await _context.StudentEnrollments
            .FirstOrDefaultAsync(e => e.StudentId == studentId && e.ClassId == classId);
    }

    public async Task<StudentEnrollment> CreateEnrollmentAsync(StudentEnrollment enrollment)
    {
        _context.StudentEnrollments.Add(enrollment);
        await _context.SaveChangesAsync();
        return await GetEnrollmentByIdAsync(enrollment.Id);
    }

    public async Task<bool> DeleteEnrollmentAsync(int id)
    {
        var enrollment = await _context.StudentEnrollments.FindAsync(id);
        if (enrollment == null)
        {
            throw new KeyNotFoundException($"Enrollment with ID {id} not found.");
        }

        _context.StudentEnrollments.Remove(enrollment);
        await _context.SaveChangesAsync();
        return true;
    }
}
