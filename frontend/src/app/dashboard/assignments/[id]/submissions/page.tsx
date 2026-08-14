'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SubmissionStatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatDate, getGradeLetter, getFileUrl } from '@/lib/utils';
import { Assignment, Submission, SubmissionStatus } from '@/types';
import Link from 'next/link';
import {
  ArrowLeft,
  User as UserIcon,
  ExternalLink,
  Award,
  MessageSquare,
  FileCheck,
  FileIcon,
  Download,
} from 'lucide-react';

export default function AssignmentSubmissionsPage() {
  const params = useParams();
  const assignmentId = Number(params.id);

  const { role } = useAuth();
  const { showToast } = useToast();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  // Grade modal
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [marks, setMarks] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>('');
  const [status, setStatus] = useState<SubmissionStatus>('Graded');
  const [savingGrade, setSavingGrade] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assign, subs] = await Promise.all([
        api.getAssignmentById(assignmentId),
        api.getSubmissionsByAssignment(assignmentId),
      ]);
      setAssignment(assign);
      setSubmissions(subs);
    } catch (e: any) {
      showToast('error', 'Error loading submissions', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignmentId) {
      loadData();
    }
  }, [assignmentId]);

  const openGradeModal = (sub: Submission) => {
    setGradingSubmission(sub);
    setMarks(sub.marks !== undefined && sub.marks !== null ? sub.marks : assignment?.maxMarks || 100);
    setFeedback(sub.feedback || '');
    setStatus(sub.status === 'Submitted' ? 'Graded' : sub.status);
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSubmission) return;

    try {
      setSavingGrade(true);
      await api.gradeSubmission(gradingSubmission.id, {
        marks: Number(marks),
        feedback,
        status,
      });

      showToast(
        'success',
        'Submission Graded',
        `Score of ${marks}/${assignment?.maxMarks} awarded to ${gradingSubmission.studentName || 'student'}.`
      );

      setGradingSubmission(null);
      loadData();
    } catch (e: any) {
      showToast('error', 'Grading Failed', e.message);
    } finally {
      setSavingGrade(false);
    }
  };

  const currentGradeLetter = getGradeLetter(marks, assignment?.maxMarks || 100);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Navigation */}
        <div>
          <Link
            href="/dashboard/assignments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Assignments
          </Link>
        </div>

        {/* Assignment summary header */}
        {assignment && (
          <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                  {assignment.className || `Class #${assignment.classId}`} • {assignment.subjectName || `Subject #${assignment.subjectId}`}
                </span>
                <h1 className="text-xl font-bold text-slate-900 mt-1">
                  {assignment.title}
                </h1>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl line-clamp-2">
                  {assignment.description}
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 shrink-0">
                <div className="text-center px-2">
                  <p className="text-xs text-slate-500 font-medium">Max Score</p>
                  <p className="text-lg font-bold text-slate-900">{assignment.maxMarks} pts</p>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div className="text-center px-2">
                  <p className="text-xs text-slate-500 font-medium">Received</p>
                  <p className="text-lg font-bold text-indigo-600">{submissions.length}</p>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div className="text-center px-2">
                  <p className="text-xs text-slate-500 font-medium">Graded</p>
                  <p className="text-lg font-bold text-emerald-600">
                    {submissions.filter((s) => s.status === 'Graded').length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Submissions Table / Cards */}
        {loading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : submissions.length === 0 ? (
          <EmptyState
            title="No Submissions Yet"
            description="Students have not turned in any responses for this assignment yet."
          />
        ) : (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-indigo-600" /> Student Submissions ({submissions.length})
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {submissions.map((sub) => {
                const subGrade = sub.marks !== null && sub.marks !== undefined
                  ? getGradeLetter(sub.marks, assignment?.maxMarks || 100)
                  : null;

                return (
                  <div
                    key={sub.id}
                    className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-indigo-200 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    {/* Left: Student & Answer */}
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs">
                          {sub.studentName ? sub.studentName.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 text-sm">
                            {sub.studentName || `Student #${sub.studentId}`}
                          </h3>
                          <p className="text-xs text-slate-500">{sub.studentEmail}</p>
                        </div>
                        <SubmissionStatusBadge status={sub.status} />
                        <span className="text-xs text-slate-400">
                          Turned in {formatDate(sub.submittedAt)}
                        </span>
                      </div>

                      {/* Submitted Answer Box */}
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
                        <p className="text-[11px] font-semibold text-slate-500 mb-1">
                          Student's Answer:
                        </p>
                        <p className="whitespace-pre-wrap leading-relaxed">{sub.answerText}</p>

                        {sub.attachmentUrl && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                              <FileIcon className="h-3.5 w-3.5 text-indigo-600" />
                              <span>Attached Document / Link</span>
                            </div>
                            <a
                              href={getFileUrl(sub.attachmentUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-300 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-slate-50 font-medium shadow-2xs transition-colors"
                            >
                              <Download className="h-3.5 w-3.5" /> View / Download File
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Feedback banner if already graded */}
                      {sub.feedback && (
                        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 flex items-start gap-2">
                          <MessageSquare className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-indigo-800">Teacher's Feedback: </span>
                            {sub.feedback}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right: Score & Grade Action */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                      <div className="text-right">
                        {sub.marks !== null && sub.marks !== undefined ? (
                          <div>
                            <span className="text-xs text-slate-500">Score Awarded:</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xl font-bold text-slate-900">
                                {sub.marks} <span className="text-xs font-normal text-slate-500">/ {assignment?.maxMarks}</span>
                              </span>
                              {subGrade && (
                                <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Grade: {subGrade.letter}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">Not Graded Yet</span>
                        )}
                      </div>

                      {(role === 'Teacher' || role === 'Admin') && (
                        <button
                          type="button"
                          onClick={() => openGradeModal(sub)}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition-colors cursor-pointer"
                        >
                          {sub.status === 'Graded' ? 'Edit Grade' : 'Grade Submission'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Grade Modal */}
        <Modal
          isOpen={!!gradingSubmission}
          onClose={() => setGradingSubmission(null)}
          title={`Grade Submission — ${gradingSubmission?.studentName || 'Student'}`}
          description={`Assignment: ${assignment?.title} (Max: ${assignment?.maxMarks} Marks)`}
        >
          <form onSubmit={handleSaveGrade} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Marks (0 - {assignment?.maxMarks}) *
                </label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="number"
                    min={0}
                    max={assignment?.maxMarks || 1000}
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value))}
                    required
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Calculated Grade
                </label>
                <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-slate-50 border border-slate-300">
                  <span className="text-sm font-bold text-slate-900">
                    Grade {currentGradeLetter.letter}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({Math.round((marks / (assignment?.maxMarks || 100)) * 100)}%)
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Evaluation Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Graded">Graded</option>
                <option value="UnderReview">Under Review</option>
                <option value="ResubmissionRequested">Request Resubmission</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teacher's Qualitative Feedback
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={3}
                placeholder="Constructive feedback on strengths and areas for improvement..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGradingSubmission(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingGrade}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors disabled:opacity-50"
              >
                {savingGrade ? 'Saving Grade...' : 'Save Grade'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
