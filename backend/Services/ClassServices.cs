
using AssignmentManagement.Models;
using AssignmentManagement.Repositories;
using AssignmentManagement.DTOs;
namespace AssignmentManagement.Services;
public class ClassService : IClassService
{
    private readonly IClassRepositories _classRepository;

    public ClassService(IClassRepositories classRepository)
    {
        _classRepository = classRepository;
    }

    public async Task<IEnumerable<Class>> GetAllClassesAsync()
    {
        return await _classRepository.GetAllClassesAsync();
    }

    public async Task<Class> GetClassByIdAsync(int id)
    {
        return await _classRepository.GetClassByIdAsync(id);
    }

    public async Task<Class> CreateClassAsync(ClassDto classDto)
    {
        var classObj = new Class
        {
            Name = classDto.Name,
            Section = classDto.Section
        };
        return await _classRepository.CreateClassAsync(classObj);
    }

    public async Task<Class> UpdateClassAsync(int id, ClassDto classDto)
    {
        var classObj = new Class
        {
            Name = classDto.Name,
            Section = classDto.Section
        };
        return await _classRepository.UpdateClassAsync(id, classObj);
    }

    public async Task<bool> DeleteClassAsync(int id)
    {
        return await _classRepository.DeleteClassAsync(id);
    }
}