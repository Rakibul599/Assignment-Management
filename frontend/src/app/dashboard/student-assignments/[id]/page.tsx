'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SubmissionStatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { formatDate, getGradeLetter, getDaysRemaining, getFileUrl, formatFileSize } from '@/lib/utils';
import { Assignment, Submission } from '@/types';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Clock,
  Award,
  Send,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  UploadCloud,
  FileIcon,
  X,
  Link as LinkIcon,
  Download,
} from 'lucide-react';

export default function StudentAssignmentDetailPage() {
  const params = useParams();
  const assignmentId = Number(params.id);

  const { showToast } = useToast();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  // Form
  const [answerText, setAnswerText] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attachmentMode, setAttachmentMode] = useState<'file' | 'link'>('file');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [assign, mySubs] = await Promise.all([
        api.getAssignmentById(assignmentId),
        api.getMySubmissions(),
      ]);
      setAssignment(assign);

      const existing = mySubs.find((s) => s.assignmentId === assignmentId);
      if (existing) {
        setSubmission(existing);
        setAnswerText(existing.answerText);
        setAttachmentUrl(existing.attachmentUrl || '');
        if (existing.attachmentUrl) {
          if (existing.attachmentUrl.startsWith('/uploads/')) {
            setAttachmentMode('file');
            const name = existing.attachmentUrl.split('/').pop() || 'uploaded-file';
            setUploadedFileName(name);
          } else {
            setAttachmentMode('link');
          }
        }
      }
    } catch (e: any) {
      showToast('error', 'Error loading assignment details', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignmentId) {
      loadData();
    }
  }, [assignmentId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 30 * 1024 * 1024) {
      showToast('warning', 'File too large', 'Max file size allowed is 30MB.');
      return;
    }

    try {
      setUploading(true);
      const res = await api.uploadFile(file);
      setAttachmentUrl(res.fileUrl);
      setUploadedFileName(res.fileName || file.name);
      showToast('success', 'File Uploaded', `${file.name} attached successfully.`);
    } catch (err: any) {
      showToast('error', 'Upload Failed', err.message || 'Could not upload the file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveAttachment = () => {
    setAttachmentUrl('');
    setUploadedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim() && !attachmentUrl.trim()) {
      showToast('warning', 'Validation Error', 'Please enter your answer text or attach a PDF/file.');
      return;
    }

    try {
      setSubmitting(true);
      if (submission) {
        // Update existing submission
        await api.updateSubmission(submission.id, {
          answerText: answerText.trim() || 'Submission with attached document.',
          attachmentUrl: attachmentUrl.trim() || undefined,
        });
        showToast('success', 'Submission Updated', 'Your updated response was submitted successfully.');
      } else {
        // Create new submission
        await api.createSubmission({
          assignmentId,
          answerText: answerText.trim() || 'Submission with attached document.',
          attachmentUrl: attachmentUrl.trim() || undefined,
        });
        showToast('success', 'Assignment Submitted!', 'Your work has been turned in for evaluation.');
      }

      loadData();
    } catch (e: any) {
      showToast('error', 'Submission Failed', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <LoadingSpinner size="lg" message="Loading assignment..." />
      </DashboardLayout>
    );
  }

  if (!assignment) {
    return (
      <DashboardLayout>
        <div className="text-center py-16">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900">Assignment Not Found</h2>
          <p className="text-sm text-slate-600 mt-1">
            This assignment might have been removed or unpublished.
          </p>
          <Link
            href="/dashboard/student-assignments"
            className="inline-block mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium"
          >
            Back to Assignments
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const remaining = getDaysRemaining(assignment.deadline);
  const gradeLetter = submission?.marks !== null && submission?.marks !== undefined
    ? getGradeLetter(submission.marks, assignment.maxMarks)
    : null;

  const isAttachmentFile = submission?.attachmentUrl?.startsWith('/uploads/') || submission?.attachmentUrl?.match(/\.(pdf|doc|docx|zip|rar|png|jpg|jpeg|txt)$/i);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Navigation */}
        <Link
          href="/dashboard/student-assignments"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Assignments
        </Link>

        {/* Assignment Hero Header */}
        <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
              {assignment.className || `Class #${assignment.classId}`}
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
              {assignment.subjectName || `Subject #${assignment.subjectId}`}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {assignment.title}
          </h1>

          {/* Key metadata chips */}
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <Clock className="h-4 w-4 text-slate-500" />
              <span className="text-slate-500">Due Date:</span>
              <span className="font-medium text-slate-900">{formatDate(assignment.deadline)}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700">
              <Award className="h-4 w-4 text-indigo-600" />
              <span className="text-slate-500">Max Points:</span>
              <span className="font-semibold text-slate-900">{assignment.maxMarks}</span>
            </div>

            <div
              className={`px-3 py-1.5 rounded-lg border font-medium ${
                remaining.isExpired
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {remaining.label}
            </div>
          </div>
        </div>

        {/* Assignment Instructions */}
        <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4 text-indigo-600" /> Assignment Instructions
          </h2>
          <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
            {assignment.description}
          </div>
        </div>

        {/* Graded Feedback Card if already evaluated */}
        {submission && submission.status === 'Graded' && (
          <div className="p-6 rounded-xl border border-emerald-200 bg-emerald-50/50 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Grading Evaluation</h3>
                  <p className="text-xs text-slate-500">Your work has been evaluated by the instructor</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500 font-medium">Final Score</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-2xl font-black text-slate-900">
                    {submission.marks} <span className="text-xs text-slate-500 font-normal">/ {assignment.maxMarks}</span>
                  </span>
                  {gradeLetter && (
                    <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Grade {gradeLetter.letter}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {submission.feedback && (
              <div className="p-3.5 rounded-lg bg-white border border-emerald-200 text-xs text-slate-800">
                <p className="text-xs font-semibold text-emerald-800 mb-1 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" /> Instructor Feedback:
                </p>
                <p className="leading-relaxed">{submission.feedback}</p>
              </div>
            )}
          </div>
        )}

        {/* Submission Section */}
        <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              Your Solution & Submission
            </h2>
            {submission && (
              <div className="flex items-center gap-2">
                <SubmissionStatusBadge status={submission.status} />
              </div>
            )}
          </div>

          {submission && submission.status === 'Graded' ? (
            /* Read-only view for Graded submission */
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 mb-1">Your Submitted Response:</p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {submission.answerText}
                </p>
              </div>

              {submission.attachmentUrl && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileIcon className="h-4 w-4 text-indigo-600" />
                    <span className="text-xs text-slate-700 font-medium">
                      Attached Document:
                    </span>
                  </div>
                  <a
                    href={getFileUrl(submission.attachmentUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-slate-50 font-medium shadow-2xs transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" /> Open / Download Attachment
                  </a>
                </div>
              )}
            </div>
          ) : (
            /* Editable Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Solution Text / Written Answer
                </label>
                <textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  rows={5}
                  placeholder="Type your complete solution, explanations, or notes here..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>

              {/* Attachment Mode Selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Attach Assignment File (PDF / DOCX) or Web Link
                  </label>
                  <div className="flex gap-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setAttachmentMode('file')}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        attachmentMode === 'file'
                          ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Upload File / PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttachmentMode('link')}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        attachmentMode === 'link'
                          ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Web Link / URL
                    </button>
                  </div>
                </div>

                {attachmentMode === 'file' ? (
                  <div>
                    {attachmentUrl ? (
                      /* Attached file display */
                      <div className="flex items-center justify-between p-3 rounded-lg bg-indigo-50/60 border border-indigo-200">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                            <FileIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {uploadedFileName || attachmentUrl.split('/').pop()}
                            </p>
                            <a
                              href={getFileUrl(attachmentUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-indigo-600 hover:underline inline-flex items-center gap-1"
                            >
                              View attached file <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleRemoveAttachment}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white transition-colors ml-2 shrink-0"
                          title="Remove file"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      /* Dropzone */
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                          uploading
                            ? 'bg-slate-50 border-slate-300'
                            : 'border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30'
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.doc,.docx,.zip,.rar,.txt,.png,.jpg,.jpeg,.pptx,.ppt"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                        <div className="flex flex-col items-center justify-center">
                          <UploadCloud className="h-8 w-8 text-indigo-500 mb-2" />
                          {uploading ? (
                            <p className="text-xs text-slate-600 font-medium">
                              Uploading document, please wait...
                            </p>
                          ) : (
                            <>
                              <p className="text-xs font-semibold text-slate-800">
                                Click or drag & drop to upload your assignment PDF / File
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Supports PDF, DOCX, DOC, ZIP, PNG, JPG (Max 30MB)
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="url"
                      value={attachmentUrl}
                      onChange={(e) => setAttachmentUrl(e.target.value)}
                      placeholder="https://github.com/username/project or https://drive.google.com/..."
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting
                    ? 'Submitting...'
                    : submission
                    ? 'Update Submission'
                    : 'Turn In Assignment'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
