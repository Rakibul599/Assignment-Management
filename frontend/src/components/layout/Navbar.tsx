'use client';

import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { RoleBadge } from '../common/StatusBadge';
import { Menu, LogOut, User as UserIcon, BookOpen } from 'lucide-react';
import Link from 'next/link';

interface NavbarProps {
  onMenuToggle?: () => void;
}

export function Navbar({ onMenuToggle }: NavbarProps) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 w-full border-b border-slate-200 bg-white shadow-xs">
      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm text-slate-900 truncate">
              Assignment Management System
            </span>
          </div>
        </div>

        {/* Right user & actions */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-3">
              {/* Role badge */}
              <div className="hidden sm:block">
                <RoleBadge role={user.role} />
              </div>

              {/* User info */}
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                  {user.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="h-3.5 w-3.5" />}
                </div>
                <div className="hidden md:block">
                  <p className="text-xs font-semibold text-slate-800 leading-tight">{user.name}</p>
                  <p className="text-[11px] text-slate-500 leading-tight truncate max-w-[140px]">
                    {user.email}
                  </p>
                </div>
              </Link>

              {/* Logout button */}
              <button
                type="button"
                onClick={logout}
                title="Log out"
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
