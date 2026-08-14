import {
  User,
  UserCreateDto,
  ClassItem,
  ClassCreateDto,
  SubjectItem,
  SubjectCreateDto,
  TeacherAssignment,
  TeacherAssignmentCreateDto,
  StudentEnrollment,
  StudentEnrollmentCreateDto,
  Assignment,
  AssignmentCreateDto,
  Submission,
  SubmissionCreateDto,
  SubmissionUpdateDto,
  SubmissionGradeDto,
  AuthResponse,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers,
      });
    } catch (err: unknown) {
      const error = err as Error;
      throw new Error(`Network error: ${error?.message || 'Failed to connect to backend server. Make sure the backend is running at ' + API_BASE_URL}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    // Handle non-JSON or error responses
    let data: unknown;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          localStorage.removeItem('token');
          window.location.href = '/login?expired=1';
        }
      }
      
      const resObj = data as Record<string, unknown> | null;
      let errorMessage = 'An error occurred';
      if (resObj) {
        if (typeof resObj.message === 'string') errorMessage = resObj.message;
        else if (typeof resObj.title === 'string') errorMessage = resObj.title;
        else if (resObj.errors && typeof resObj.errors === 'object') {
          errorMessage = Object.values(resObj.errors as Record<string, string[]>).flat().join(', ');
        }
      }
      throw new Error(errorMessage || `Request failed with status ${response.status}`);
    }

    return data as T;
  }

  // --- Auth ---
  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // --- Users ---
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/api/users');
  }

  async getUserById(id: number): Promise<User> {
    return this.request<User>(`/api/users/${id}`);
  }

  async createUser(dto: UserCreateDto): Promise<User> {
    return this.request<User>('/api/users', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateUser(id: number, dto: Partial<UserCreateDto>): Promise<User> {
    return this.request<User>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteUser(id: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/api/users/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Classes ---
  async getClasses(): Promise<ClassItem[]> {
    return this.request<ClassItem[]>('/api/classes');
  }

  async getClassById(id: number): Promise<ClassItem> {
    return this.request<ClassItem>(`/api/classes/${id}`);
  }

  async createClass(dto: ClassCreateDto): Promise<ClassItem> {
    return this.request<ClassItem>('/api/classes', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateClass(id: number, dto: ClassCreateDto): Promise<ClassItem> {
    return this.request<ClassItem>(`/api/classes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteClass(id: number): Promise<void> {
    return this.request<void>(`/api/classes/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Subjects ---
  async getSubjects(): Promise<SubjectItem[]> {
    return this.request<SubjectItem[]>('/api/subjects');
  }

  async getSubjectById(id: number): Promise<SubjectItem> {
    return this.request<SubjectItem>(`/api/subjects/${id}`);
  }

  async createSubject(dto: SubjectCreateDto): Promise<SubjectItem> {
    return this.request<SubjectItem>('/api/subjects', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateSubject(id: number, dto: SubjectCreateDto): Promise<SubjectItem> {
    return this.request<SubjectItem>(`/api/subjects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteSubject(id: number): Promise<void> {
    return this.request<void>(`/api/subjects/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Teacher Assignments ---
  async getTeacherAssignments(): Promise<TeacherAssignment[]> {
    return this.request<TeacherAssignment[]>('/api/teacher-assignments');
  }

  async getTeacherAssignmentsByTeacher(teacherId: number): Promise<TeacherAssignment[]> {
    return this.request<TeacherAssignment[]>(`/api/teacher-assignments/teacher/${teacherId}`);
  }

  async getTeacherAssignmentsByClass(classId: number): Promise<TeacherAssignment[]> {
    return this.request<TeacherAssignment[]>(`/api/teacher-assignments/class/${classId}`);
  }

  async createTeacherAssignment(dto: TeacherAssignmentCreateDto): Promise<TeacherAssignment> {
    return this.request<TeacherAssignment>('/api/teacher-assignments', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async deleteTeacherAssignment(id: number): Promise<void> {
    return this.request<void>(`/api/teacher-assignments/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Student Enrollments ---
  async getStudentEnrollments(): Promise<StudentEnrollment[]> {
    return this.request<StudentEnrollment[]>('/api/student-enrollments');
  }

  async getStudentEnrollmentsByClass(classId: number): Promise<StudentEnrollment[]> {
    return this.request<StudentEnrollment[]>(`/api/student-enrollments/class/${classId}`);
  }

  async getStudentEnrollmentsByStudent(studentId: number): Promise<StudentEnrollment[]> {
    return this.request<StudentEnrollment[]>(`/api/student-enrollments/student/${studentId}`);
  }

  async createStudentEnrollment(dto: StudentEnrollmentCreateDto): Promise<StudentEnrollment> {
    return this.request<StudentEnrollment>('/api/student-enrollments', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async deleteStudentEnrollment(id: number): Promise<void> {
    return this.request<void>(`/api/student-enrollments/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Assignments ---
  async getAssignments(): Promise<Assignment[]> {
    return this.request<Assignment[]>('/api/assignments');
  }

  async getAssignmentById(id: number): Promise<Assignment> {
    return this.request<Assignment>(`/api/assignments/${id}`);
  }

  async getAssignmentsByClass(classId: number): Promise<Assignment[]> {
    return this.request<Assignment[]>(`/api/assignments/class/${classId}`);
  }

  async getAssignmentsByTeacher(teacherId: number): Promise<Assignment[]> {
    return this.request<Assignment[]>(`/api/assignments/teacher/${teacherId}`);
  }

  async createAssignment(dto: AssignmentCreateDto): Promise<Assignment> {
    return this.request<Assignment>('/api/assignments', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateAssignment(id: number, dto: Partial<AssignmentCreateDto>): Promise<Assignment> {
    return this.request<Assignment>(`/api/assignments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async togglePublishAssignment(id: number): Promise<Assignment> {
    return this.request<Assignment>(`/api/assignments/${id}/publish`, {
      method: 'PATCH',
    });
  }

  async deleteAssignment(id: number): Promise<void> {
    return this.request<void>(`/api/assignments/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Submissions ---
  async getAllSubmissions(): Promise<Submission[]> {
    return this.request<Submission[]>('/api/submissions');
  }

  async getSubmissionsByAssignment(assignmentId: number): Promise<Submission[]> {
    return this.request<Submission[]>(`/api/submissions/assignment/${assignmentId}`);
  }

  async getMySubmissions(): Promise<Submission[]> {
    return this.request<Submission[]>('/api/submissions/my-submissions');
  }

  async getSubmissionById(id: number): Promise<Submission> {
    return this.request<Submission>(`/api/submissions/${id}`);
  }

  async createSubmission(dto: SubmissionCreateDto): Promise<Submission> {
    return this.request<Submission>('/api/submissions', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async updateSubmission(id: number, dto: SubmissionUpdateDto): Promise<Submission> {
    return this.request<Submission>(`/api/submissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async gradeSubmission(id: number, dto: SubmissionGradeDto): Promise<Submission> {
    return this.request<Submission>(`/api/submissions/${id}/grade`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    });
  }

  async deleteSubmission(id: number): Promise<void> {
    return this.request<void>(`/api/submissions/${id}`, {
      method: 'DELETE',
    });
  }

  // --- File Upload ---
  async uploadFile(file: File): Promise<{ fileName: string; fileUrl: string; fileSize: number; contentType: string }> {
    const token = this.getToken();
    const headers: Record<string, string> = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const formData = new FormData();
    formData.append('file', file);

    const url = `${API_BASE_URL}/api/upload`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });
    } catch (err: unknown) {
      const error = err as Error;
      throw new Error(`Network error: ${error?.message || 'Failed to upload file'}`);
    }

    if (!response.ok) {
      let errorMessage = 'Failed to upload file';
      try {
        const errorData = await response.json();
        if (errorData?.message) errorMessage = errorData.message;
      } catch {
        // use default
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }
}

export const api = new ApiClient();
