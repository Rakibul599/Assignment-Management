using AssignmentManagement.Models;
using AssignmentManagement.Data;
using AssignmentManagement.DTOs;
using AssignmentManagement.Repositories;

namespace AssignmentManagement.Services;

public class UserService : IUserService
{
    private readonly IUserRepositories _userRepository;

    public UserService(IUserRepositories userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<IEnumerable<User>> GetAllUsersAsync()
    {
        return await _userRepository.GetAllUsersAsync();
    }

    public async Task<User> GetUserByIdAsync(int id)
    {
        return await _userRepository.GetUserByIdAsync(id);
    }

    public async Task<User?> GetUserByEmailAsync(string email)
    {
        return await _userRepository.GetUserByEmailAsync(email);
    }

    public async Task<User> CreateUserAsync(UserDto userDto)
    {
        var existingUser = await _userRepository.GetUserByEmailAsync(userDto.Email);
        if (existingUser != null)
        {
            throw new InvalidOperationException("User with this email already exists.");
        }
        string hashedPassword = BCrypt.Net.BCrypt.HashPassword(userDto.Password);
        userDto.Password = hashedPassword;
        var user = new User
        {
            Name = userDto.Name,
            Email = userDto.Email,
            Password = userDto.Password,
            Role = userDto.Role
        };

        return await _userRepository.CreateUserAsync(user);
    }

    public async Task<User> UpdateUserAsync(int id, UserDto userDto)
    {
        var existingUser = await _userRepository.GetUserByIdAsync(id);
        if (existingUser == null)
        {
            throw new Exception("User not found");
        }

        var userWithEmail = await _userRepository.GetUserByEmailAsync(userDto.Email);
        if (userWithEmail != null && userWithEmail.Id != id)
        {
            throw new InvalidOperationException("Email is already in use by another user.");
        }
        string hashedPassword = BCrypt.Net.BCrypt.HashPassword(userDto.Password);
        userDto.Password = hashedPassword;
        existingUser.Name = userDto.Name;
        existingUser.Email = userDto.Email;
        existingUser.Password = userDto.Password;
        existingUser.Role = userDto.Role;

        return await _userRepository.UpdateUserAsync(id, existingUser);
    }

    public async Task<bool> DeleteUserAsync(int id)
    {
        return await _userRepository.DeleteUserAsync(id);
    }
}
