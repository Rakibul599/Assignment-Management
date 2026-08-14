import React from 'react';
import { SubmissionStatus, UserRole } from '@/types';
import { getRoleBadgeStyle, getStatusBadgeStyle, getGradeLetter } from '@/lib/utils';

export function RoleBadge({ role }: { role?: UserRole | string | null }) {
  const style = getRoleBadgeStyle(role || 'Student');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style.bg}`}
    >
      {role || 'Student'}
    </span>
  );
}

export function StatusBadge({ status }: { status?: SubmissionStatus | string | null }) {
  const style = getStatusBadgeStyle(status || 'Pending');
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

// Alias for compatibility
export const SubmissionStatusBadge = StatusBadge;

export function GradeBadge({
  marks,
  maxMarks = 100,
}: {
  marks: number;
  maxMarks?: number;
}) {
  const { letter, color } = getGradeLetter(marks, maxMarks);
  return (
    <div className="inline-flex items-center gap-2">
      <span className={`text-base font-bold ${color}`}>{letter}</span>
      <span className="text-xs text-slate-500 font-medium">
        ({marks}/{maxMarks})
      </span>
    </div>
  );
}

export function PublishedBadge({ isPublished }: { isPublished?: boolean }) {
  return isPublished ? (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
      Published
    </span>
  ) : (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
      Draft
    </span>
  );
}

// Alias for compatibility
export const PublishBadge = PublishedBadge;
