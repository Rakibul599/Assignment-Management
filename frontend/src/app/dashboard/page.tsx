'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatsCard } from '@/components/common/StatsCard';
import { RoleBadge, StatusBadge, PublishedBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDate, getDaysRemaining } from '@/lib/utils';
import {
  Users,
  GraduationCap,
  BookOpen,
  FileText,
  CheckSquare,
  Clock,
  Award,
  ArrowRight,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { User, ClassItem, SubjectItem, Assignment, Submission, StudentEnrollment, TeacherAssignment } from '@/types';

export default function DashboardPage() {
  const { user, role } = useAuth();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [teacherAssignments, setTeacherAssignments] = useState<TeacherAssignment[]>([]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      setLoading(true);
      try {
        if (user.role === 'Admin') {
          const [u, c, s, a, sub, tAss, sEnr] = await Promise.all([
            api.getUsers().catch(() => []),
            api.getClasses().catch(() => []),
            api.getSubjects().catch(() => []),
            api.getAssignments().catch(() => []),
            api.getAllSubmissions().catch(() => []),
            api.getTeacherAssignments().catch(() => []),
            api.getStudentEnrollments().catch(() => []),
          ]);
          setUsers(u);
          setClasses(c);
          setSubjects(s);
          setAssignments(a);
          setSubmissions(sub);
          setTeacherAssignments(tAss);
          setEnrollments(sEnr);
        } else if (user.role === 'Teacher') {
          const [a, c, s, tAss] = await Promise.all([
            api.getAssignmentsByTeacher(user.id).catch(() => []),
            api.getClasses().catch(() => []),
            api.getSubjects().catch(() => []),
            api.getTeacherAssignmentsByTeacher(user.id).catch(() => []),
          ]);
          setAssignments(a);
          setClasses(c);
          setSubjects(s);
          setTeacherAssignments(tAss);

          const subPromises = a.map((assign) =>
            api.getSubmissionsByAssignment(assign.id).catch(() => [])
          );
          const allSubsArrays = await Promise.all(subPromises);
          setSubmissions(allSubsArrays.flat());
        } else if (user.role === 'Student') {
          const [a, mySubs, enr] = await Promise.all([
            api.getAssignments().catch(() => []),
            api.getMySubmissions().catch(() => []),
            api.getStudentEnrollmentsByStudent(user.id).catch(() => []),
          ]);
          setAssignments(a);
          setSubmissions(mySubs);
          setEnrollments(enr);
        }
      } catch (e) {
        console.error('Error fetching dashboard metrics', e);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [user]);

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner size="lg" message="Loading dashboard data..." />
      </DashboardLayout>
    );
  }

  const publishedAssignments = assignments.filter((a) => a.isPublished);
  const pendingGradingSubmissions = submissions.filter((s) => s.status !== 'Graded');
  const gradedSubmissions = submissions.filter((s) => s.status === 'Graded');
  
  let averageGrade = 0;
  if (gradedSubmissions.length > 0) {
    const totalMarks = gradedSubmissions.reduce((acc, curr) => acc + (curr.marks || 0), 0);
    averageGrade = Math.round(totalMarks / gradedSubmissions.length);
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                {role} Workspace
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome, {user?.name}!
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {role === 'Admin' && 'System administration, user roles, class allocation, and audit log.'}
              {role === 'Teacher' && 'Create assignments, monitor student submissions, and grade work.'}
              {role === 'Student' && 'View your enrolled classes, submit assignments, and review grades.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {role === 'Teacher' && (
              <Link
                href="/dashboard/assignments/create"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors"
              >
                <PlusCircle className="h-4 w-4" /> Create Assignment
              </Link>
            )}

            {role === 'Student' && (
              <Link
                href="/dashboard/student-assignments"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors"
              >
                <FileText className="h-4 w-4" /> View Assignments
              </Link>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        {role === 'Admin' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Users"
              value={users.length}
              icon={Users}
              description={`${users.filter((u) => u.role === 'Student').length} Students, ${users.filter((u) => u.role === 'Teacher').length} Teachers`}
              color="purple"
            />
            <StatsCard
              title="Classes & Sections"
              value={classes.length}
              icon={GraduationCap}
              description={`${subjects.length} Subjects active`}
              color="blue"
            />
            <StatsCard
              title="Total Assignments"
              value={assignments.length}
              icon={FileText}
              description={`${publishedAssignments.length} Published`}
              color="indigo"
            />
            <StatsCard
              title="Total Submissions"
              value={submissions.length}
              icon={CheckSquare}
              description={`${gradedSubmissions.length} Evaluated`}
              color="emerald"
            />
          </div>
        )}

        {role === 'Teacher' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="My Assignments"
              value={assignments.length}
              icon={FileText}
              description={`${publishedAssignments.length} Published`}
              color="indigo"
            />
            <StatsCard
              title="Assigned Classes"
              value={teacherAssignments.length}
              icon={GraduationCap}
              description="Active allocations"
              color="purple"
            />
            <StatsCard
              title="Pending to Grade"
              value={pendingGradingSubmissions.length}
              icon={Clock}
              description="Needs review"
              color="amber"
            />
            <StatsCard
              title="Graded Work"
              value={gradedSubmissions.length}
              icon={CheckSquare}
              description="Evaluated with feedback"
              color="emerald"
            />
          </div>
        )}

        {role === 'Student' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Enrolled Classes"
              value={enrollments.length}
              icon={GraduationCap}
              description="Active courses"
              color="indigo"
            />
            <StatsCard
              title="Total Assignments"
              value={assignments.length}
              icon={FileText}
              description="Assigned by teachers"
              color="blue"
            />
            <StatsCard
              title="Submissions Done"
              value={submissions.length}
              icon={CheckSquare}
              description={`${gradedSubmissions.length} graded`}
              color="emerald"
            />
            <StatsCard
              title="Average Marks"
              value={gradedSubmissions.length > 0 ? `${averageGrade} pts` : 'N/A'}
              icon={Award}
              description="Across evaluated tasks"
              color="purple"
            />
          </div>
        )}

        {/* Content Section */}
        {role === 'Admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Links */}
            <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h2 className="text-base font-semibold text-slate-900 mb-3">Quick Navigation</h2>
              <div className="space-y-2">
                <Link
                  href="/dashboard/users"
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-sm"
                >
                  <div className="flex items-center gap-3">
                    <Users className="h-4 w-4 text-purple-600" />
                    <span className="font-medium text-slate-700">User Accounts</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>

                <Link
                  href="/dashboard/classes"
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-sm"
                >
                  <div className="flex items-center gap-3">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-slate-700">Classes & Sections</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>

                <Link
                  href="/dashboard/subjects"
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-sm"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-indigo-600" />
                    <span className="font-medium text-slate-700">Subjects Catalog</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>

                <Link
                  href="/dashboard/teacher-assignments"
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-sm"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-emerald-600" />
                    <span className="font-medium text-slate-700">Teacher Allocations</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
              </div>
            </div>

            {/* Recent Assignments Table */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Assignments</h2>
                <Link
                  href="/dashboard/assignments"
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  View All <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {assignments.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No assignments created yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50">
                        <th className="py-2.5 px-3">Title</th>
                        <th className="py-2.5 px-3">Class / Subject</th>
                        <th className="py-2.5 px-3">Deadline</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {assignments.slice(0, 5).map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2.5 px-3 font-medium text-slate-900 max-w-[180px] truncate">
                            {a.title}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 text-xs">
                            {a.className || `Class #${a.classId}`} - {a.subjectName || `Sub #${a.subjectId}`}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 text-xs">{formatDate(a.deadline)}</td>
                          <td className="py-2.5 px-3">
                            <PublishedBadge isPublished={a.isPublished} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {role === 'Teacher' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">My Assignments</h2>
                <p className="text-xs text-slate-500">Manage submissions and grades for your courses</p>
              </div>
              <Link
                href="/dashboard/assignments"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {assignments.length === 0 ? (
              <div className="text-center py-10">
                <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-600">No assignments created yet.</p>
                <Link
                  href="/dashboard/assignments/create"
                  className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium"
                >
                  <PlusCircle className="h-4 w-4" /> Create Assignment
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignments.slice(0, 6).map((a) => {
                  const assignSubs = submissions.filter((s) => s.assignmentId === a.id);
                  const pendingSubs = assignSubs.filter((s) => s.status !== 'Graded');

                  return (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-xs transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <PublishedBadge isPublished={a.isPublished} />
                          <span className="text-xs font-medium text-slate-500">
                            Max: {a.maxMarks} pts
                          </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm line-clamp-1">{a.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                          {a.description}
                        </p>
                        <div className="mt-3 text-xs text-slate-500">
                          <span>{a.className || `Class ${a.classId}`} • {a.subjectName || `Subject ${a.subjectId}`}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-xs text-slate-600 font-medium">
                          {assignSubs.length} Submissions {pendingSubs.length > 0 && `(${pendingSubs.length} pending)`}
                        </span>

                        <Link
                          href={`/dashboard/assignments/${a.id}/submissions`}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs font-medium transition-colors"
                        >
                          Grade Work
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {role === 'Student' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Active Course Assignments</h2>
                <p className="text-xs text-slate-500">Deadlines and pending tasks</p>
              </div>
              <Link
                href="/dashboard/student-assignments"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                All Assignments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {assignments.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700">All caught up!</p>
                <p className="text-xs text-slate-500 mt-0.5">No pending assignments at this time.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignments.slice(0, 6).map((a) => {
                  const remaining = getDaysRemaining(a.deadline);
                  const mySub = submissions.find((s) => s.assignmentId === a.id);

                  return (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-xs transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                              remaining.isExpired
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {remaining.label}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{a.maxMarks} pts</span>
                        </div>

                        <h3 className="font-semibold text-slate-900 text-sm line-clamp-1">{a.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-1">{a.description}</p>
                        <div className="mt-2 text-xs text-slate-500">
                          {a.className || `Class ${a.classId}`} • {a.subjectName || `Subject ${a.subjectId}`}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                        <div>
                          {mySub ? (
                            <StatusBadge status={mySub.status} />
                          ) : (
                            <span className="text-xs text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              Not Submitted
                            </span>
                          )}
                        </div>

                        <Link
                          href={`/dashboard/student-assignments/${a.id}`}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
                        >
                          {mySub ? 'View / Edit' : 'Submit'}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
