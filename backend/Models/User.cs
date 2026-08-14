namespace AssignmentManagement.Models;

    public enum UserRole
{
    Admin,
    Teacher,
    Student
}
    public class User
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public UserRole Role { get; set; }=UserRole.Student;
    }
