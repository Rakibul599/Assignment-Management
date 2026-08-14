'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SubmissionStatusBadge } from '@/components/common/StatusBadge';
import { SearchFilter } from '@/components/common/SearchFilter';
import { TableSkeleton } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { formatDate, getGradeLetter, getFileUrl } from '@/lib/utils';
import { Submission } from '@/types';
import {
  CheckSquare,
  Eye,
  ExternalLink,
  Trash2,
  Download,
  FileIcon,
} from 'lucide-react';

export default function SubmissionsPage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // View submission modal
  const [viewingSub, setViewingSub] = useState<Submission | null>(null);

  // Delete modal (Admin only)
  const [deletingSub, setDeletingSub] = useState<Submission | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      let data: Submission[] = [];
      if (role === 'Student') {
        data = await api.getMySubmissions();
      } else if (role === 'Teacher' && user?.id) {
        const myAssigns = await api.getAssignmentsByTeacher(user.id);
        const subPromises = myAssigns.map((a) =>
          api.getSubmissionsByAssignment(a.id).catch(() => [])
        );
        const subsArray = await Promise.all(subPromises);
        data = subsArray.flat();
      } else {
        // Admin
        data = await api.getAllSubmissions();
      }
      setSubmissions(data);
    } catch (e: any) {
      showToast('error', 'Failed to load submissions', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSubmissions();
    }
  }, [user, role]);

  const handleDelete = async () => {
    if (!deletingSub) return;
    try {
      setIsDeleting(true);
      await api.deleteSubmission(deletingSub.id);
      showToast('success', 'Submission Deleted', 'The submission record was removed.');
      setDeletingSub(null);
      fetchSubmissions();
    } catch (e: any) {
      showToast('error', 'Delete Failed', e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    const matchesSearch =
      (s.studentName && s.studentName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (s.studentEmail && s.studentEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (s.assignmentTitle && s.assignmentTitle.toLowerCase().includes(searchTerm.toLowerCase())) ||
      s.answerText.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || s.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="h-6 w-6 text-indigo-600" />{' '}
              {role === 'Student' ? 'My Submissions' : 'Submissions & Records'}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {role === 'Student'
                ? 'Review all your submitted assignments, scores, and instructor feedback'
                : 'Audit and track student submissions and grading metrics'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search by student, assignment, or text..."
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterOptions={[
              { label: 'Submitted', value: 'Submitted' },
              { label: 'Under Review', value: 'UnderReview' },
              { label: 'Graded', value: 'Graded' },
              { label: 'Resubmission Req.', value: 'ResubmissionRequested' },
            ]}
            filterLabel="All Statuses"
          />
          <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing {filteredSubmissions.length} of {submissions.length} submissions
          </div>
        </div>

        {/* Table / List */}
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : filteredSubmissions.length === 0 ? (
          <EmptyState
            title="No Submissions Found"
            description={
              searchTerm
                ? 'No submissions matched your search criteria.'
                : 'No submissions have been recorded yet.'
            }
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">Assignment</th>
                    {role !== 'Student' && <th className="px-6 py-3">Student</th>}
                    <th className="px-6 py-3">Turned In</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Marks</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((s) => {
                    const gradeLetter = s.marks !== null && s.marks !== undefined
                      ? getGradeLetter(s.marks, 100)
                      : null;

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-3.5">
                          <div>
                            <p className="font-medium text-slate-900">
                              {s.assignmentTitle || `Assignment #${s.assignmentId}`}
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                              {s.answerText}
                            </p>
                          </div>
                        </td>

                        {role !== 'Student' && (
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 font-semibold text-xs border border-indigo-100">
                                {s.studentName ? s.studentName.charAt(0).toUpperCase() : 'S'}
                              </div>
                              <div>
                                <p className="font-medium text-slate-900 text-xs">
                                  {s.studentName || `Student #${s.studentId}`}
                                </p>
                                <p className="text-[11px] text-slate-500">{s.studentEmail}</p>
                              </div>
                            </div>
                          </td>
                        )}

                        <td className="px-6 py-3.5 text-xs text-slate-600">
                          {formatDate(s.submittedAt)}
                        </td>

                        <td className="px-6 py-3.5">
                          <SubmissionStatusBadge status={s.status} />
                        </td>

                        <td className="px-6 py-3.5">
                          {s.marks !== null && s.marks !== undefined ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-slate-900">{s.marks} pts</span>
                              {gradeLetter && (
                                <span className="text-[11px] px-1.5 py-0.5 rounded font-medium bg-slate-100 text-slate-700">
                                  {gradeLetter.letter}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Not evaluated</span>
                          )}
                        </td>

                        <td className="px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setViewingSub(s)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              title="View details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>

                            {role === 'Admin' && (
                              <button
                                onClick={() => setDeletingSub(s)}
                                className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete submission"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View Details Modal */}
        <Modal
          isOpen={!!viewingSub}
          onClose={() => setViewingSub(null)}
          title={viewingSub?.assignmentTitle || 'Submission Details'}
          description={`Student: ${viewingSub?.studentName || `ID #${viewingSub?.studentId}`} • Submitted on ${formatDate(viewingSub?.submittedAt)}`}
        >
          {viewingSub && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-xs text-slate-500">Current Status:</span>
                  <div className="mt-1">
                    <SubmissionStatusBadge status={viewingSub.status} />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500">Awarded Marks:</span>
                  <p className="text-lg font-bold text-slate-900">
                    {viewingSub.marks !== null && viewingSub.marks !== undefined
                      ? `${viewingSub.marks} pts`
                      : 'Pending Evaluation'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Submitted Answer Text
                </label>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap max-h-52 overflow-y-auto leading-relaxed">
                  {viewingSub.answerText}
                </div>
              </div>

              {viewingSub.attachmentUrl && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Attached Document / File
                  </label>
                  <a
                    href={getFileUrl(viewingSub.attachmentUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between p-2.5 w-full rounded-lg bg-slate-50 border border-slate-200 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-slate-100 font-medium transition-colors"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileIcon className="h-4 w-4 shrink-0 text-indigo-600" />
                      <span className="truncate">{viewingSub.attachmentUrl.split('/').pop() || viewingSub.attachmentUrl}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 shrink-0 text-xs font-semibold ml-2">
                      <Download className="h-3.5 w-3.5" /> Download
                    </span>
                  </a>
                </div>
              )}

              {viewingSub.feedback && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teacher's Feedback
                  </label>
                  <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 leading-relaxed">
                    {viewingSub.feedback}
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setViewingSub(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Modal */}
        <ConfirmDialog
          isOpen={!!deletingSub}
          onClose={() => setDeletingSub(null)}
          onConfirm={handleDelete}
          title="Delete Submission"
          message={`Are you sure you want to delete this submission record?`}
          confirmLabel="Delete"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
