using AssignmentManagement.Models;
using Microsoft.EntityFrameworkCore;

namespace AssignmentManagement.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        // Ensure database is created & migrations are applied
        await context.Database.MigrateAsync();

        // 1. Seed Users
        if (!await context.Users.AnyAsync())
        {
            var defaultUsers = new List<User>
            {
                new User
                {
                    Name = "System Admin",
                    Email = "admin@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    Role = UserRole.Admin
                },
                new User
                {
                    Name = "Prof. John Smith",
                    Email = "teacher@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Teacher@123"),
                    Role = UserRole.Teacher
                },
                new User
                {
                    Name = "Dr. Sarah Connor",
                    Email = "teacher2@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Teacher@123"),
                    Role = UserRole.Teacher
                },
                new User
                {
                    Name = "Jane Student",
                    Email = "student@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Student@123"),
                    Role = UserRole.Student
                },
                new User
                {
                    Name = "Alex Johnson",
                    Email = "student2@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Student@123"),
                    Role = UserRole.Student
                },
                new User
                {
                    Name = "Rahim Ahmed",
                    Email = "student3@gmail.com",
                    Password = BCrypt.Net.BCrypt.HashPassword("Student@123"),
                    Role = UserRole.Student
                }
            };

            await context.Users.AddRangeAsync(defaultUsers);
            await context.SaveChangesAsync();
        }

        // 2. Seed Classes
        if (!await context.Classes.AnyAsync())
        {
            var defaultClasses = new List<Class>
            {
                new Class { Name = "Class 10", Section = "A" },
                new Class { Name = "Class 10", Section = "B" },
                new Class { Name = "Class 11", Section = "Science A" },
                new Class { Name = "Computer Science", Section = "Batch 2026" }
            };

            await context.Classes.AddRangeAsync(defaultClasses);
            await context.SaveChangesAsync();
        }

        // 3. Seed Subjects
        if (!await context.Subjects.AnyAsync())
        {
            var defaultSubjects = new List<Subject>
            {
                new Subject { Name = "Mathematics", Code = "MATH101", Description = "Advanced Algebra, Trigonometry & Calculus" },
                new Subject { Name = "Physics", Code = "PHY101", Description = "Classical Mechanics, Optics & Thermodynamics" },
                new Subject { Name = "Computer Science", Code = "CSE101", Description = "Data Structures, Algorithms & OOP with C#" },
                new Subject { Name = "English Literature", Code = "ENG101", Description = "Modern English Prose, Poetry & Critical Essays" }
            };

            await context.Subjects.AddRangeAsync(defaultSubjects);
            await context.SaveChangesAsync();
        }

        // Fetch seeded records for relationships
        var users = await context.Users.ToListAsync();
        var classes = await context.Classes.ToListAsync();
        var subjects = await context.Subjects.ToListAsync();

        var admin = users.FirstOrDefault(u => u.Role == UserRole.Admin);
        var teacher1 = users.FirstOrDefault(u => u.Email == "teacher@gmail.com") ?? users.FirstOrDefault(u => u.Role == UserRole.Teacher);
        var teacher2 = users.FirstOrDefault(u => u.Email == "teacher2@gmail.com") ?? teacher1;
        var student1 = users.FirstOrDefault(u => u.Email == "student@gmail.com") ?? users.FirstOrDefault(u => u.Role == UserRole.Student);
        var student2 = users.FirstOrDefault(u => u.Email == "student2@gmail.com") ?? student1;
        var student3 = users.FirstOrDefault(u => u.Email == "student3@gmail.com") ?? student1;

        var class10A = classes.FirstOrDefault(c => c.Name == "Class 10" && c.Section == "A") ?? classes[0];
        var class10B = classes.FirstOrDefault(c => c.Name == "Class 10" && c.Section == "B") ?? classes[0];
        var class11Sci = classes.FirstOrDefault(c => c.Name == "Class 11") ?? classes[0];
        var classCSE = classes.FirstOrDefault(c => c.Name == "Computer Science") ?? classes[0];

        var subMath = subjects.FirstOrDefault(s => s.Code == "MATH101") ?? subjects[0];
        var subPhy = subjects.FirstOrDefault(s => s.Code == "PHY101") ?? subjects[0];
        var subCSE = subjects.FirstOrDefault(s => s.Code == "CSE101") ?? subjects[0];
        var subEng = subjects.FirstOrDefault(s => s.Code == "ENG101") ?? subjects[0];

        // 4. Seed Teacher Assignments
        if (!await context.TeacherAssignments.AnyAsync() && teacher1 != null)
        {
            var teacherAssignments = new List<TeacherAssignment>
            {
                new TeacherAssignment { TeacherId = teacher1.Id, ClassId = classCSE.Id, SubjectId = subCSE.Id },
                new TeacherAssignment { TeacherId = teacher1.Id, ClassId = class11Sci.Id, SubjectId = subPhy.Id },
                new TeacherAssignment { TeacherId = teacher2?.Id ?? teacher1.Id, ClassId = class10A.Id, SubjectId = subMath.Id },
                new TeacherAssignment { TeacherId = teacher2?.Id ?? teacher1.Id, ClassId = class10B.Id, SubjectId = subEng.Id }
            };

            await context.TeacherAssignments.AddRangeAsync(teacherAssignments);
            await context.SaveChangesAsync();
        }

        // 5. Seed Student Enrollments
        if (!await context.StudentEnrollments.AnyAsync() && student1 != null)
        {
            var studentEnrollments = new List<StudentEnrollment>
            {
                // Jane Student -> Enrolled in CS Batch 2026 & Class 11 Science
                new StudentEnrollment { StudentId = student1.Id, ClassId = classCSE.Id },
                new StudentEnrollment { StudentId = student1.Id, ClassId = class11Sci.Id },

                // Alex Johnson -> Enrolled in CS Batch 2026 & Class 10 A
                new StudentEnrollment { StudentId = student2?.Id ?? student1.Id, ClassId = classCSE.Id },
                new StudentEnrollment { StudentId = student2?.Id ?? student1.Id, ClassId = class10A.Id },

                // Rahim Ahmed -> Enrolled in Class 10 A & Class 10 B
                new StudentEnrollment { StudentId = student3?.Id ?? student1.Id, ClassId = class10A.Id },
                new StudentEnrollment { StudentId = student3?.Id ?? student1.Id, ClassId = class10B.Id }
            };

            await context.StudentEnrollments.AddRangeAsync(studentEnrollments);
            await context.SaveChangesAsync();
        }

        // 6. Seed Assignments
        if (!await context.Assignments.AnyAsync() && teacher1 != null)
        {
            var defaultAssignments = new List<Assignment>
            {
                new Assignment
                {
                    Title = "Implement Binary Search Tree in C#",
                    Description = "Develop a generic Binary Search Tree (BST) class in C# supporting Insert, Search, and In-Order / Pre-Order Traversal. Write clean, self-documenting code with proper time complexity analysis.",
                    Deadline = DateTime.UtcNow.AddDays(7),
                    MaxMarks = 100,
                    IsPublished = true,
                    ClassId = classCSE.Id,
                    SubjectId = subCSE.Id,
                    TeacherId = teacher1.Id,
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                },
                new Assignment
                {
                    Title = "Newtonian Mechanics Problem Set 3",
                    Description = "Solve problem questions 1 through 10 from Chapter 4 covering Newton's Three Laws of Motion, Friction, and Tension forces. Show complete step-by-step vector calculations.",
                    Deadline = DateTime.UtcNow.AddDays(10),
                    MaxMarks = 50,
                    IsPublished = true,
                    ClassId = class11Sci.Id,
                    SubjectId = subPhy.Id,
                    TeacherId = teacher1.Id,
                    CreatedAt = DateTime.UtcNow.AddDays(-1)
                },
                new Assignment
                {
                    Title = "Quadratic Equations and Complex Roots",
                    Description = "Complete exercises on discriminant evaluation, quadratic formula proofs, and finding complex conjugate roots for high-degree polynomial equations.",
                    Deadline = DateTime.UtcNow.AddDays(5),
                    MaxMarks = 40,
                    IsPublished = true,
                    ClassId = class10A.Id,
                    SubjectId = subMath.Id,
                    TeacherId = teacher2?.Id ?? teacher1.Id,
                    CreatedAt = DateTime.UtcNow.AddDays(-3)
                },
                new Assignment
                {
                    Title = "Shakespearean Drama Critical Essay",
                    Description = "Write a 1200-word analytical essay discussing the thematic contrast between Ambition and Guilt in Shakespeare's Macbeth.",
                    Deadline = DateTime.UtcNow.AddDays(14),
                    MaxMarks = 100,
                    IsPublished = false, // Draft assignment for testing teacher publishing
                    ClassId = class10B.Id,
                    SubjectId = subEng.Id,
                    TeacherId = teacher2?.Id ?? teacher1.Id,
                    CreatedAt = DateTime.UtcNow
                }
            };

            await context.Assignments.AddRangeAsync(defaultAssignments);
            await context.SaveChangesAsync();
        }

        // 7. Seed Submissions
        if (!await context.Submissions.AnyAsync() && student1 != null)
        {
            var assignments = await context.Assignments.ToListAsync();
            var bstAssignment = assignments.FirstOrDefault(a => a.Title.Contains("Binary Search Tree"));

            if (bstAssignment != null)
            {
                var defaultSubmissions = new List<Submission>
                {
                    new Submission
                    {
                        AssignmentId = bstAssignment.Id,
                        StudentId = student1.Id,
                        AnswerText = "I have implemented the Binary Search Tree using C# generics (Node<T> and BST<T>). Included recursion for Insert and Search operations, plus non-recursive In-Order traversal.",
                        Status = SubmissionStatus.Graded,
                        Marks = 95,
                        Feedback = "Outstanding work, Jane! The time complexity breakdown and clean recursion methods are spot-on.",
                        SubmittedAt = DateTime.UtcNow.AddDays(-1)
                    },
                    new Submission
                    {
                        AssignmentId = bstAssignment.Id,
                        StudentId = student2?.Id ?? student1.Id,
                        AnswerText = "Completed the BST implementation in C# with automated xUnit test cases covering edge conditions like empty tree and duplicate node keys.",
                        Status = SubmissionStatus.Submitted,
                        Marks = null,
                        Feedback = null,
                        SubmittedAt = DateTime.UtcNow.AddHours(-3)
                    }
                };

                await context.Submissions.AddRangeAsync(defaultSubmissions);
                await context.SaveChangesAsync();
            }
        }
    }
}
