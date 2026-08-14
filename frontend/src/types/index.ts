export type UserRole = 'Admin' | 'Teacher' | 'Student';

export type SubmissionStatus = 'Submitted' | 'UnderReview' | 'Graded' | 'ResubmissionRequested';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface UserCreateDto {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
}

export interface ClassItem {
  id: number;
  name: string;
  section: string;
}

export interface ClassCreateDto {
  name: string;
  section: string;
}

export interface SubjectItem {
  id: number;
  name: string;
  code: string;
  description?: string;
}

export interface SubjectCreateDto {
  name: string;
  code: string;
  description?: string;
}

export interface TeacherAssignment {
  id: number;
  teacherId: number;
  teacherName: string;
  classId: number;
  className: string;
  subjectId: number;
  subjectName: string;
}

export interface TeacherAssignmentCreateDto {
  teacherId: number;
  classId: number;
  subjectId: number;
}

export interface StudentEnrollment {
  id: number;
  studentId: number;
  studentName: string;
  studentEmail: string;
  classId: number;
  className: string;
}

export interface StudentEnrollmentCreateDto {
  studentId: number;
  classId: number;
}

export interface Assignment {
  id: number;
  title: string;
  description: string;
  deadline: string;
  maxMarks: number;
  isPublished: boolean;
  classId: number;
  className?: string;
  subjectId: number;
  subjectName?: string;
  teacherId?: number;
  teacherName?: string;
  createdAt?: string;
}

export interface AssignmentCreateDto {
  title: string;
  description: string;
  deadline: string;
  maxMarks: number;
  isPublished: boolean;
  classId: number;
  subjectId: number;
}

export interface Submission {
  id: number;
  assignmentId: number;
  assignmentTitle?: string;
  studentId: number;
  studentName?: string;
  studentEmail?: string;
  answerText: string;
  attachmentUrl?: string;
  submittedAt: string;
  updatedAt?: string;
  marks?: number;
  feedback?: string;
  status: SubmissionStatus;
}

export interface SubmissionCreateDto {
  assignmentId: number;
  answerText: string;
  attachmentUrl?: string;
}

export interface SubmissionUpdateDto {
  answerText: string;
  attachmentUrl?: string;
}

export interface SubmissionGradeDto {
  marks: number;
  feedback?: string;
  status: SubmissionStatus;
}

export interface AuthResponse {
  token: string;
}

export interface DecodedToken {
  nameid?: string;
  email?: string;
  role?: UserRole;
  exp?: number;
  iss?: string;
  aud?: string;
  [key: string]: unknown;
}
