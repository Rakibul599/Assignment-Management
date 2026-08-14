using AssignmentManagement.Models;  
using AssignmentManagement.DTOs;
namespace AssignmentManagement.Services;
public interface IClassService
{
    Task<IEnumerable<Class>> GetAllClassesAsync();
    Task<Class> GetClassByIdAsync(int id);
    Task<Class> CreateClassAsync(ClassDto classDto);
    Task<Class> UpdateClassAsync(int id, ClassDto classDto);
    Task<bool> DeleteClassAsync(int id);
}