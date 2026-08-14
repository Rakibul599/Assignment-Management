import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { SubmissionStatus, UserRole } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatDateShort(dateString?: string | null): string {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
}

export function isDeadlinePassed(deadline?: string | null): boolean {
  if (!deadline) return false;
  return new Date(deadline).getTime() < Date.now();
}

export function getDaysRemaining(deadline?: string | null): {
  days: number;
  hours: number;
  isExpired: boolean;
  label: string;
} {
  if (!deadline) return { days: 0, hours: 0, isExpired: false, label: 'No deadline' };
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, isExpired: true, label: 'Deadline Expired' };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) {
    return { days, hours, isExpired: false, label: `${days}d ${hours}h left` };
  }
  return { days, hours, isExpired: false, label: `${hours}h left` };
}

export function getRoleBadgeStyle(role?: UserRole | string): { bg: string; text: string; border: string } {
  switch (role) {
    case 'Admin':
      return {
        bg: 'bg-purple-50 text-purple-700 border-purple-200',
        text: 'text-purple-700',
        border: 'border-purple-200',
      };
    case 'Teacher':
      return {
        bg: 'bg-blue-50 text-blue-700 border-blue-200',
        text: 'text-blue-700',
        border: 'border-blue-200',
      };
    case 'Student':
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    default:
      return {
        bg: 'bg-slate-100 text-slate-700 border-slate-200',
        text: 'text-slate-700',
        border: 'border-slate-200',
      };
  }
}

export function getStatusBadgeStyle(status?: SubmissionStatus | string): {
  bg: string;
  label: string;
  dot: string;
} {
  switch (status) {
    case 'Graded':
      return {
        bg: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        label: 'Graded',
        dot: 'bg-emerald-500',
      };
    case 'Submitted':
      return {
        bg: 'bg-blue-50 text-blue-700 border border-blue-200',
        label: 'Submitted',
        dot: 'bg-blue-500',
      };
    case 'UnderReview':
      return {
        bg: 'bg-amber-50 text-amber-700 border border-amber-200',
        label: 'Under Review',
        dot: 'bg-amber-500',
      };
    case 'ResubmissionRequested':
      return {
        bg: 'bg-rose-50 text-rose-700 border border-rose-200',
        label: 'Resubmit Requested',
        dot: 'bg-rose-500',
      };
    default:
      return {
        bg: 'bg-slate-100 text-slate-700 border border-slate-200',
        label: status || 'Pending',
        dot: 'bg-slate-400',
      };
  }
}

export function getGradeLetter(marks: number, maxMarks: number = 100): { letter: string; color: string } {
  if (maxMarks <= 0) return { letter: 'N/A', color: 'text-slate-600' };
  const percentage = (marks / maxMarks) * 100;
  if (percentage >= 90) return { letter: 'A+', color: 'text-emerald-700' };
  if (percentage >= 80) return { letter: 'A', color: 'text-emerald-600' };
  if (percentage >= 70) return { letter: 'B', color: 'text-blue-700' };
  if (percentage >= 60) return { letter: 'C', color: 'text-amber-700' };
  if (percentage >= 50) return { letter: 'D', color: 'text-orange-700' };
  return { letter: 'F', color: 'text-rose-700' };
}

export function getFileUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5037';
  return `${apiBase}${url.startsWith('/') ? url : `/${url}`}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

