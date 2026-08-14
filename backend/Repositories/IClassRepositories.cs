
using AssignmentManagement.Models;
namespace AssignmentManagement.Repositories;
public interface IClassRepositories
{
    Task<IEnumerable<Class>> GetAllClassesAsync();
    Task<Class> GetClassByIdAsync(int id);
    Task<Class> CreateClassAsync(Class classObj);
    Task<Class> UpdateClassAsync(int id, Class classObj);
    Task<bool> DeleteClassAsync(int id);
}