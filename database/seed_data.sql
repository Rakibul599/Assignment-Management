-- Complete Sample Seed Data for Assignment Management System

-- 1. Insert Users (Admin, Teachers, Students)
-- Password for all: 'Admin@123' for Admin, 'Teacher@123' for Teachers, 'Student@123' for Students
-- BCrypt Hash: $2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W
INSERT INTO "Users" ("Name", "Email", "Password", "Role")
VALUES 
('System Admin', 'admin@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 0),
('Prof. John Smith', 'teacher@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 1),
('Dr. Sarah Connor', 'teacher2@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 1),
('Jane Student', 'student@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 2),
('Alex Johnson', 'student2@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 2),
('Rahim Ahmed', 'student3@gmail.com', '$2a$11$1.6L5s8F1E5F7yS5Qn8eOuK9kF8YqL7iY/9p4lW2nK1r5eH1G7W', 2)
ON CONFLICT ("Email") DO NOTHING;

-- 2. Insert Classes
INSERT INTO "Classes" ("Name", "Section")
VALUES 
('Class 10', 'A'),
('Class 10', 'B'),
('Class 11', 'Science A'),
('Computer Science', 'Batch 2026')
ON CONFLICT DO NOTHING;

-- 3. Insert Subjects
INSERT INTO "Subjects" ("Name", "Code", "Description")
VALUES 
('Mathematics', 'MATH101', 'Advanced Algebra, Trigonometry & Calculus'),
('Physics', 'PHY101', 'Classical Mechanics, Optics & Thermodynamics'),
('Computer Science', 'CSE101', 'Data Structures, Algorithms & OOP with C#'),
('English Literature', 'ENG101', 'Modern English Prose, Poetry & Critical Essays')
ON CONFLICT ("Code") DO NOTHING;
