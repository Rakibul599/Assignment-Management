# Assignment Management System

A full-stack, enterprise-grade **Assignment Management System** featuring **Role-Based Access Control (RBAC)** for **Admin**, **Teacher**, and **Student** roles. Built with **ASP.NET Core (.NET 10/8)** Web API on the backend and **Next.js (App Router, TypeScript, Tailwind CSS)** on the frontend, with **PostgreSQL** for persistence.

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Main Features](#-main-features)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Demo Credentials](#-demo-credentials)
- [🐳 Docker Setup (Recommended One-Click Run)](#-docker-setup-recommended-one-click-run)
- [Environment Configuration](#-environment-configuration)
- [Database Setup](#-database-setup)
- [Running the Backend](#-running-the-backend)
- [Running the Frontend](#-running-the-frontend)
- [Running the Tests](#-running-the-tests)
- [Assumptions & Business Rules](#-assumptions--business-rules)
- [Known Limitations](#-known-limitations)
- [Submission Checklist Confirmation](#-submission-checklist-confirmation)

---

## 🌟 Project Overview

The Assignment Management System streamlines academic workflows in schools, universities, and coaching centers. It provides dedicated dashboards and permissions for:

- **Administrators**: Manage user accounts, classes, subjects, teacher allocations, student enrollments, and system-wide audits.
- **Teachers**: Create, publish, update, and manage assignments with deadlines; review student submissions, view attached PDF/docs, and grade submissions with constructive feedback.
- **Students**: View published assignments for enrolled courses, submit coursework with text answers and PDF/file attachments, view deadlines, and check grades & teacher feedback.

---

## 🚀 Main Features

### 🛡️ 1. Role-Based Access Control (RBAC) & Security

- **JWT Bearer Authentication** with secure token validation.
- Backend API role-based policy enforcement (`[Authorize(Roles = "Admin,Teacher")]`, etc.).
- Secure password hashing using **BCrypt.Net**.
- CORS preflight and credentials handling.

### 👥 2. Multi-Role Dashboards

- **Admin Portal**: Complete directory of Users, Classes, Sections, Subjects, Teacher Assignments, Student Enrollments, and Submissions audit.
- **Teacher Portal**: Class-specific assignment creation, draft/publish toggles, deadline enforcement, and grading workspace.
- **Student Portal**: Enrolled assignments list, submission status badges (`Pending`, `Submitted`, `Late`, `Graded`), submission history, and grade scores.

### 📎 3. File & PDF Document Uploads

- Dedicated file handling controller (`POST /api/upload`) supporting **PDF, DOCX, ZIP, PNG, JPG, PPTX** files up to 30 MB.
- Static file serving via ASP.NET Core static file middleware with direct download/view capability.
- Drag-and-drop submission interface with support for both file uploads and external link attachments.

### ⚖️ 4. Grading & Evaluation System

- Teachers can review submitted answer texts and uploaded attachments.
- Validate marks against maximum marks allowed (`dto.Marks <= assignment.MaxMarks`).
- Provide personalized feedback and status updates (`Graded`).

---

## 💻 Technology Stack

| Layer                 | Technology                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend**          | [Next.js](https://nextjs.org/) (App Router, TypeScript, React 19)                                                                                |
| **Styling**           | [Tailwind CSS](https://tailwindcss.com/) (Clean, accessible light theme)                                                                         |
| **Icons & UI**        | [Lucide React](https://lucide.dev/), Custom Modals, Toast Context                                                                                |
| **Backend API**       | [ASP.NET Core](https://dotnet.microsoft.com/) (.NET 10 / .NET 8) Web API                                                                         |
| **ORM / Data**        | [Entity Framework Core](https://learn.microsoft.com/en-us/ef/core/) with [Npgsql.EntityFrameworkCore.PostgreSQL](https://www.npgsql.org/efcore/) |
| **Database**          | [PostgreSQL](https://www.postgresql.org/) (Relational DB)                                                                                        |
| **Authentication**    | JWT Bearer Tokens (`Microsoft.AspNetCore.Authentication.JwtBearer`)                                                                              |
| **Security**          | BCrypt Password Hashing (`BCrypt.Net-Next`)                                                                                                      |
| **API Documentation** | Swagger / OpenAPI UI                                                                                                                             |
| **Unit Testing**      | [xUnit](https://xunit.net/) & [Moq](https://github.com/moq/moq4)                                                                                 |

---

## 📂 Project Structure

```
AssignmentManagement/
├── backend/
│   ├── Controllers/             # API Endpoints (Auth, Users, Classes, Subjects, Assignments, Submissions, Upload)
│   ├── Data/                    # AppDbContext, DbSeeder, schema.sql
│   ├── DTOs/                    # Data Transfer Objects for requests and responses
│   ├── Middleware/              # ExceptionHandlingMiddleware
│   ├── Migrations/              # Entity Framework Core Migrations
│   ├── Models/                  # Domain Entities (User, Class, Subject, Assignment, Submission, etc.)
│   ├── Repositories/            # Data Access Layer interfaces and implementations
│   ├── Services/                # Business logic layer interfaces and implementations
│   ├── wwwroot/                 # Static uploads storage directory
│   ├── Dockerfile               # Multi-stage .NET 10 Web API container build
│   ├── .dockerignore            # Backend docker build exclusions
│   ├── appsettings.json         # Backend configuration (Connection string, JWT keys)
│   ├── appsettings.example.json # Example backend configuration template
│   └── Program.cs               # Application startup, DI container, and middleware pipeline
│
├── frontend/
│   ├── src/
│   │   ├── app/                 # Next.js App Router pages
│   │   │   ├── dashboard/       # Protected dashboard views (Admin, Teacher, Student)
│   │   │   │   ├── assignments/ # Assignment list, create, and submission grading
│   │   │   │   ├── classes/     # Class & section management
│   │   │   │   ├── profile/     # User profile & account details
│   │   │   │   ├── student-assignments/ # Student assignment view & submission
│   │   │   │   ├── student-enrollments/ # Student enrollment management
│   │   │   │   ├── subjects/    # Subject catalog management
│   │   │   │   ├── submissions/ # Submissions audit & history
│   │   │   │   ├── teacher-assignments/ # Teacher allocation
│   │   │   │   └── users/       # User directory
│   │   │   ├── login/           # Modern authentication page with 1-click demo autofill
│   │   │   └── layout.tsx       # Root layout, metadata, and Toast/Auth providers
│   │   ├── components/          # Reusable UI components (Modal, ConfirmDialog, StatusBadge, etc.)
│   │   ├── lib/                 # ApiClient, AuthContext, ToastContext, formatting utils
│   │   └── types/               # TypeScript interfaces and enums
│   ├── Dockerfile               # Multi-stage Next.js standalone container build
│   ├── .dockerignore            # Frontend docker build exclusions
│   ├── .env.example             # Frontend environment variables template
│   ├── package.json             # Frontend dependencies and scripts
│   └── tsconfig.json            # TypeScript compiler configuration
│
├── database/
│   ├── schema.sql               # Full PostgreSQL table DDL script
│   └── seed_data.sql            # Sample seed data SQL script
│
├── tests/
│   └── AssignmentManagement.Tests/ # xUnit Unit Tests (Business logic, deadline checks, grading)
│       ├── AssignmentServiceTests.cs
│       └── SubmissionServiceTests.cs
│
├── .dockerignore                # Root docker ignore file
├── .env.example                 # Root environment variables template
├── docker-compose.yml           # Multi-container orchestration (PostgreSQL + Backend + Frontend)
├── AssignmentManagement.sln     # Root .NET Solution (Backend + Tests)
└── README.md                    # Complete project documentation
```

---

## 🔑 Demo Credentials

The application automatically seeds 3 functional demo accounts upon backend startup. You can also click the quick-fill demo buttons on the login page:

| Role        | Name             | Email                | Password      |
| ----------- | ---------------- | -------------------- | ------------- |
| **Admin**   | System Admin     | `admin@gmail.com`    | `Admin@123`   |
| **Teacher** | Prof. John Smith | `teacher@gmail.com`  | `Teacher@123` |
| **Teacher** | Dr. Sarah Connor | `teacher2@gmail.com` | `Teacher@123` |
| **Student** | Jane Student     | `student@gmail.com`  | `Student@123` |
| **Student** | Alex Johnson     | `student2@gmail.com` | `Student@123` |
| **Student** | Rahim Ahmed      | `student3@gmail.com` | `Student@123` |

---

## 🐳 Docker Setup (Recommended One-Click Run)

The entire project (PostgreSQL, ASP.NET Core Backend, Next.js Frontend) can be launched simultaneously using Docker Compose with one single command.

### 1. Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (v20+)
- [Docker Compose](https://docs.docker.com/compose/) (v2+)

### 2. Start all services

From the project root directory, run:

```bash
docker compose up --build -d
```

This will automatically:

1. Start **PostgreSQL 17** and wait for it to be healthy.
2. Build & run **ASP.NET Core Web API** (runs migrations & seeds database automatically).
3. Build & run **Next.js Frontend** in standalone production mode.

### 3. Access the Application

- 🌐 **Frontend (Web Application)**: [http://localhost:3000](http://localhost:3000)
- 📄 **Backend API (Swagger Docs)**: [http://localhost:5037/swagger](http://localhost:5037/swagger)
- 🗄️ **PostgreSQL Port (Host)**: `localhost:5433` (container uses internal 5432)

### 4. Useful Docker Commands

```bash
# View real-time container logs
docker compose logs -f

# View logs for a specific service (e.g. backend)
docker compose logs -f backend

# Stop all running containers
docker compose down

# Stop containers and remove persisted database volumes (clean reset)
docker compose down -v
```

---

## ⚙️ Environment Configuration

### 1. Root `.env.example`

```env
# Frontend API URL
NEXT_PUBLIC_API_URL=http://localhost:5037
```

### 2. Backend `backend/appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=assignment_db;Username=postgres;Password=your_password"
  },
  "Jwt": {
    "Key": "YourSuperSecretKeyHereWhichIsAtLeast32BytesLong!",
    "Issuer": "AssignmentManagementApi",
    "Audience": "AssignmentManagementUsers"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

---

## 🗄️ Database Setup

### Option A: Automatic Setup & Migration (Recommended)

When the backend runs (`dotnet run` or `dotnet watch`), `DbSeeder.SeedAsync()` executes `context.Database.MigrateAsync()` automatically. It creates the database, creates all tables, and seeds the demo accounts without any manual steps.

### Option B: Manual PostgreSQL Script Execution

If you prefer manual table creation:

1. Create a database in PostgreSQL:
   ```sql
   CREATE DATABASE assignment_db;
   ```
2. Execute the schema script located at `database/schema.sql` (or `backend/Data/schema.sql`):
   ```bash
   psql -U postgres -d assignment_db -f database/schema.sql
   ```
3. (Optional) Run sample seeds:
   ```bash
   psql -U postgres -d assignment_db -f database/seed_data.sql
   ```

---

## 🏃 Running the Backend

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download) (or .NET 8+)
- PostgreSQL running locally (port 5432)

### Steps

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Restore NuGet dependencies:
   ```bash
   dotnet restore
   ```
3. Update `appsettings.json` with your PostgreSQL username and password if different.
4. Run the API:
   ```bash
   dotnet run
   # or with hot reload:
   dotnet watch
   ```
5. The API is accessible at:
   - **Base URL**: `http://localhost:5037`
   - **Swagger / OpenAPI UI**: `http://localhost:5037/swagger`

---

## 🖥️ Running the Frontend

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.18+ or v20+)
- npm

### Steps

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` (optional, default falls back to `http://localhost:5037`):
   ```bash
   cp .env.example .env.local
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to:
   - **Frontend URL**: `http://localhost:3000` (Redirects directly to `/login`)

---

## 🧪 Running the Tests

The project includes an **xUnit** test suite with **Moq** covering critical business logic, deadline enforcement, role checks, and grading rules.

To execute all unit tests from the project root:

```bash
dotnet test
```

Or from the test project directory:

```bash
cd tests/AssignmentManagement.Tests
dotnet test
```

**Expected Result:**

```
Passed!  - Failed: 0, Passed: 7, Skipped: 0, Total: 7
```

---

## 📋 Assumptions & Business Rules

1. **Role Access Rules**:
   - **Admin**: Has unrestricted access to create, read, update, and delete users, classes, subjects, teacher allocations, student enrollments, and all assignments.
   - **Teacher**: Can create assignments for assigned classes and grade submissions. Teachers cannot alter other teachers' assignments unless designated by an admin.
   - **Student**: Can only view assignments belonging to their enrolled classes, submit answers before the deadline, and inspect their own submissions and grades.
2. **Assignment Deadlines**:
   - Submissions made after `assignment.Deadline` are rejected by the backend business logic (`InvalidOperationException: Submission deadline has already passed`).
3. **Grading Integrity**:
   - Awarded marks cannot exceed `assignment.MaxMarks`.
   - Submissions already marked as `Graded` cannot be re-edited by students.
4. **File Uploads**:
   - Supported extensions: `.pdf`, `.doc`, `.docx`, `.zip`, `.rar`, `.txt`, `.png`, `.jpg`, `.jpeg`, `.pptx`, `.xls`, `.xlsx`.
   - Maximum upload size: 30 MB per file.

---

## ⚠️ Known Limitations

- Single file attachment per submission (additional materials can be referenced via URL links).
- In a production cloud deployment, static files should be served via AWS S3 / Azure Blob Storage rather than local disk storage.
- Real-time push notifications (e.g. SignalR/WebSockets) for new assignment alerts can be added in future iterations.

---

## ✅ Final Checklist Confirmation

- [x] **Repository link accessible**: Complete source code structured cleanly.
- [x] **Frontend and Backend included**: Next.js frontend and ASP.NET Core backend both fully functional.
- [x] **Database setup**: Automated migration with sample seeding + standalone SQL scripts (`database/schema.sql`).
- [x] **Demo accounts**: Working credentials for Admin, Teacher, and Student provided.
- [x] **README documentation**: Setup, run instructions, and testing details clearly documented.
- [x] **Role-Based Access Control**: Strict backend JWT authorization enforced on all controller actions.
- [x] **Business rules implemented & tested**: Deadlines, grading limits, and ownership verified via xUnit unit tests.
- [x] **No real secrets committed**: Generic demo secrets provided; `.env.example` templates included.

---
