'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  UserPlus,
  FileText,
  CheckSquare,
  PlusCircle,
  FolderClock,
  User,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { role } = useAuth();

  const adminNav = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'User Directory', href: '/dashboard/users', icon: Users },
    { label: 'Classes & Sections', href: '/dashboard/classes', icon: GraduationCap },
    { label: 'Subjects Catalog', href: '/dashboard/subjects', icon: BookOpen },
    { label: 'Teacher Assignment', href: '/dashboard/teacher-assignments', icon: UserCheck },
    { label: 'Student Enrollments', href: '/dashboard/student-enrollments', icon: UserPlus },
    { label: 'All Assignments', href: '/dashboard/assignments', icon: FileText },
    { label: 'Submissions Audit', href: '/dashboard/submissions', icon: CheckSquare },
  ];

  const teacherNav = [
    { label: 'Teacher Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Assignments', href: '/dashboard/assignments', icon: FileText },
    { label: 'Create Assignment', href: '/dashboard/assignments/create', icon: PlusCircle },
    { label: 'Submissions & Grading', href: '/dashboard/submissions', icon: CheckSquare },
  ];

  const studentNav = [
    { label: 'Student Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Assignments', href: '/dashboard/student-assignments', icon: FileText },
    { label: 'Submission History', href: '/dashboard/submissions', icon: FolderClock },
  ];

  let currentNav = studentNav;
  if (role === 'Admin') currentNav = adminNav;
  else if (role === 'Teacher') currentNav = teacherNav;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 border-r border-slate-200 bg-white flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold shadow-xs">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-xs text-slate-900 leading-tight block truncate">
                Assignment Management System
              </span>
              <span className="text-[11px] text-slate-500 font-medium leading-tight block">
                {role || 'Portal'}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 mb-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Navigation
            </p>
          </div>

          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom user profile link */}
        <div className="p-3 border-t border-slate-200 shrink-0">
          <Link
            href="/dashboard/profile"
            onClick={() => {
              if (typeof window !== 'undefined' && window.innerWidth < 1024) onClose();
            }}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === '/dashboard/profile'
                ? 'bg-slate-100 text-slate-900 font-semibold'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <User className="h-4 w-4 text-slate-400" />
            <span>Profile & Account</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
