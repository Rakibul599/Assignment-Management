using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;

namespace AssignmentManagement.Repositories;

public class SubjectRepositories : ISubjectRepositories
{
    private readonly AppDbContext _context;

    public SubjectRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Subject>> GetAllSubjectsAsync()
    {
        return await _context.Subjects.ToListAsync();
    }

    public async Task<Subject> GetSubjectByIdAsync(int id)
    {
        var subject = await _context.Subjects.FindAsync(id);
        if (subject == null)
        {
            throw new KeyNotFoundException($"Subject with ID {id} not found.");
        }
        return subject;
    }

    public async Task<Subject?> GetSubjectByCodeAsync(string code)
    {
        return await _context.Subjects.FirstOrDefaultAsync(s => s.Code == code);
    }

    public async Task<Subject> CreateSubjectAsync(Subject subject)
    {
        _context.Subjects.Add(subject);
        await _context.SaveChangesAsync();
        return subject;
    }

    public async Task<Subject> UpdateSubjectAsync(int id, Subject subject)
    {
        var existingSubject = await _context.Subjects.FindAsync(id);
        if (existingSubject == null)
        {
            throw new KeyNotFoundException($"Subject with ID {id} not found.");
        }

        existingSubject.Name = subject.Name;
        existingSubject.Code = subject.Code;
        existingSubject.Description = subject.Description;

        await _context.SaveChangesAsync();
        return existingSubject;
    }

    public async Task<bool> DeleteSubjectAsync(int id)
    {
        var subject = await _context.Subjects.FindAsync(id);
        if (subject == null)
        {
            throw new KeyNotFoundException($"Subject with ID {id} not found.");
        }

        _context.Subjects.Remove(subject);
        await _context.SaveChangesAsync();
        return true;
    }
}
