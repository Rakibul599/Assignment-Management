'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PublishedBadge } from '@/components/common/StatusBadge';
import { SearchFilter } from '@/components/common/SearchFilter';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TableSkeleton } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, isDeadlinePassed } from '@/lib/utils';
import { Assignment } from '@/types';
import Link from 'next/link';
import {
  FileText,
  Plus,
  Trash2,
  Eye,
  Clock,
  GraduationCap,
  BookOpen,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

export default function AssignmentsPage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Delete
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      let data: Assignment[] = [];
      if (role === 'Teacher' && user?.id) {
        data = await api.getAssignmentsByTeacher(user.id);
      } else {
        data = await api.getAssignments();
      }
      setAssignments(data);
    } catch (e: any) {
      showToast('error', 'Failed to load assignments', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAssignments();
    }
  }, [user, role]);

  const handleTogglePublish = async (assignment: Assignment) => {
    try {
      await api.togglePublishAssignment(assignment.id);
      const newStatus = !assignment.isPublished;
      showToast(
        'success',
        newStatus ? 'Assignment Published' : 'Reverted to Draft',
        `"${assignment.title}" is now ${newStatus ? 'visible to students' : 'hidden'}.`
      );
      fetchAssignments();
    } catch (e: any) {
      showToast('error', 'Action Failed', e.message);
    }
  };

  const handleDeleteAssignment = async () => {
    if (!deletingAssignment) return;
    try {
      setIsDeleting(true);
      await api.deleteAssignment(deletingAssignment.id);
      showToast('success', 'Assignment Deleted', `"${deletingAssignment.title}" was removed.`);
      setDeletingAssignment(null);
      fetchAssignments();
    } catch (e: any) {
      showToast('error', 'Failed to delete assignment', e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.className && a.className.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.subjectName && a.subjectName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      !statusFilter ||
      (statusFilter === 'PUBLISHED' && a.isPublished) ||
      (statusFilter === 'DRAFT' && !a.isPublished);

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-6 w-6 text-indigo-600" /> Assignment Management
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Create, publish, and evaluate coursework across courses
            </p>
          </div>

          {(role === 'Teacher' || role === 'Admin') && (
            <Link
              href="/dashboard/assignments/create"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors shrink-0"
            >
              <Plus className="h-4 w-4" /> Create Assignment
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search by title, subject, or class..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterOptions={[
              { label: 'Published Only', value: 'PUBLISHED' },
              { label: 'Drafts Only', value: 'DRAFT' },
            ]}
            filterLabel="All Statuses"
          />
          <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing {filteredAssignments.length} of {assignments.length} assignments
          </div>
        </div>

        {/* Assignment Cards */}
        {loading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            title="No Assignments Found"
            description={
              searchTerm
                ? 'No assignments matched your search filter.'
                : 'No assignments have been created yet. Create your first assignment to get started!'
            }
            actionLabel={role === 'Teacher' || role === 'Admin' ? 'Create Assignment' : undefined}
            onAction={() => {
              window.location.href = '/dashboard/assignments/create';
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAssignments.map((a) => {
              const isPastDeadline = isDeadlinePassed(a.deadline);

              return (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 bg-white shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5">
                    {/* Status & Deadline tag */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <PublishedBadge isPublished={a.isPublished} />
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium border ${
                          isPastDeadline
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isPastDeadline ? 'Deadline Passed' : 'Active'}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                      {a.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                      {a.description}
                    </p>

                    {/* Class & Subject Details */}
                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1 text-slate-500">
                          <GraduationCap className="h-3.5 w-3.5 text-slate-400" /> Class:
                        </span>
                        <span className="font-medium text-slate-800">
                          {a.className || `Class #${a.classId}`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1 text-slate-500">
                          <BookOpen className="h-3.5 w-3.5 text-slate-400" /> Subject:
                        </span>
                        <span className="font-medium text-slate-800">
                          {a.subjectName || `Subject #${a.subjectId}`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-600">
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-slate-400" /> Due:
                        </span>
                        <span className="font-medium text-slate-800">
                          {formatDate(a.deadline)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-600">
                        <span className="text-slate-500">Max Marks:</span>
                        <span className="font-semibold text-indigo-600">{a.maxMarks} pts</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                    <Link
                      href={`/dashboard/assignments/${a.id}/submissions`}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium text-center transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Eye className="h-3.5 w-3.5" /> Submissions
                    </Link>

                    {(role === 'Teacher' || role === 'Admin') && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(a)}
                          title={a.isPublished ? 'Unpublish to draft' : 'Publish assignment'}
                          className={`p-1.5 rounded-lg border text-xs transition-colors ${
                            a.isPublished
                              ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {a.isPublished ? (
                            <ToggleRight className="h-4 w-4" />
                          ) : (
                            <ToggleLeft className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingAssignment(a)}
                          title="Delete assignment"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Delete Modal */}
        <ConfirmDialog
          isOpen={!!deletingAssignment}
          onClose={() => setDeletingAssignment(null)}
          onConfirm={handleDeleteAssignment}
          title="Delete Assignment"
          message={`Are you sure you want to delete assignment "${deletingAssignment?.title}"? All submitted student responses for this assignment will also be permanently deleted.`}
          confirmLabel="Delete"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
