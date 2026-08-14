'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { RoleBadge } from '@/components/common/StatusBadge';
import {
  User as UserIcon,
  Mail,
  Lock,
  ShieldCheck,
  Key,
  CheckCircle2,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, role } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (password && password !== confirmPassword) {
      showToast('warning', 'Password Mismatch', 'Password and confirmation do not match.');
      return;
    }

    try {
      setSaving(true);
      await api.updateUser(user.id, {
        name,
        email: user.email,
        role: user.role,
        ...(password ? { password } : {}),
      });

      showToast('success', 'Profile Updated', 'Your profile details have been saved.');
      setPassword('');
      setConfirmPassword('');
    } catch (e: any) {
      showToast('error', 'Update Failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <UserIcon className="h-6 w-6 text-indigo-600" /> Account Profile
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Manage your personal credentials, view system role permissions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* User overview badge card */}
          <div className="md:col-span-1 space-y-4">
            <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs text-center flex flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-2xl mb-3">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>

              <h2 className="text-base font-bold text-slate-900">{user?.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>

              <div className="mt-3">
                <RoleBadge role={user?.role} />
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 w-full text-xs text-slate-600 space-y-1.5">
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <span className="text-slate-900 font-mono">#{user?.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="text-emerald-700 font-medium">Active Session</span>
                </div>
              </div>
            </div>

            {/* Role Capabilities card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs text-xs space-y-2.5">
              <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 text-xs">
                <ShieldCheck className="h-4 w-4 text-indigo-600" /> Role Permissions
              </h3>
              {role === 'Admin' && (
                <ul className="space-y-1.5 text-slate-600">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Full CRUD User Directory
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Class & Subject Structure
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Teacher & Student Roster
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Global Submissions Audit
                  </li>
                </ul>
              )}

              {role === 'Teacher' && (
                <ul className="space-y-1.5 text-slate-600">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Create & Publish Assignments
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Inspect Student Work
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Score Marks & Give Feedback
                  </li>
                </ul>
              )}

              {role === 'Student' && (
                <ul className="space-y-1.5 text-slate-600">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> View Course Assignments
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Turn in Answers & Links
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600 shrink-0" /> Track Grades & Marks
                  </li>
                </ul>
              )}
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-2">
            <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Key className="h-4 w-4 text-indigo-600" /> Edit Profile Credentials
              </h3>

              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Display Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address (Read-only)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 mb-3">Change Password (Optional)</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          minLength={6}
                          className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          minLength={6}
                          className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
