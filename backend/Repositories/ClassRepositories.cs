using Microsoft.EntityFrameworkCore;
using AssignmentManagement.Models;
using AssignmentManagement.Data;
namespace AssignmentManagement.Repositories;
public class ClassRepositories : IClassRepositories
{
    private readonly AppDbContext _context;

    public ClassRepositories(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Class>> GetAllClassesAsync()
    {
        return await _context.Classes.ToListAsync();
    }

    public async Task<Class> GetClassByIdAsync(int id)
    {
        var classObj = await _context.Classes.FindAsync(id);
        if (classObj == null)
        {
            throw new KeyNotFoundException($"Class with ID {id} not found.");
        }
        return classObj;
    }

    public async Task<Class> CreateClassAsync(Class classObj)
    {
        _context.Classes.Add(classObj);
        await _context.SaveChangesAsync();
        return classObj;
    }

    public async Task<Class> UpdateClassAsync(int id, Class classObj)
    {
        var existingClass = await _context.Classes.FindAsync(id);
        if (existingClass == null)
        {
            throw new KeyNotFoundException($"Class with ID {id} not found.");
        }
        existingClass.Name = classObj.Name;
        existingClass.Section = classObj.Section;
        await _context.SaveChangesAsync();
        return existingClass;
    }

    public async Task<bool> DeleteClassAsync(int id)
    {
        var classObj = await _context.Classes.FindAsync(id);
        if (classObj == null)
        {
            throw new KeyNotFoundException($"Class with ID {id} not found.");
        }
        _context.Classes.Remove(classObj);
        await _context.SaveChangesAsync();
        return true;
    }
}