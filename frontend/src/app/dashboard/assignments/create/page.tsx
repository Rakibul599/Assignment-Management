'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ClassItem, SubjectItem } from '@/types';
import {
  ArrowLeft,
  Award,
  GraduationCap,
  BookOpen,
  Eye,
} from 'lucide-react';
import Link from 'next/link';

export default function CreateAssignmentPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState<number | ''>('');
  const [subjectId, setSubjectId] = useState<number | ''>('');
  const [deadline, setDeadline] = useState('');
  const [maxMarks, setMaxMarks] = useState<number>(100);
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingInitial(true);
        const [c, s] = await Promise.all([api.getClasses(), api.getSubjects()]);
        setClasses(c);
        setSubjects(s);

        if (c.length > 0) setClassId(c[0].id);
        if (s.length > 0) setSubjectId(s[0].id);

        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        nextWeek.setHours(23, 59, 0, 0);
        const formatted = nextWeek.toISOString().slice(0, 16);
        setDeadline(formatted);
      } catch (e: any) {
        showToast('error', 'Error loading classes/subjects', e.message);
      } finally {
        setLoadingInitial(false);
      }
    }

    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !classId || !subjectId || !deadline) {
      showToast('warning', 'Incomplete Form', 'Please complete all required fields.');
      return;
    }

    try {
      setSubmitting(true);
      await api.createAssignment({
        title,
        description,
        classId: Number(classId),
        subjectId: Number(subjectId),
        deadline: new Date(deadline).toISOString(),
        maxMarks: Number(maxMarks),
        isPublished,
      });

      showToast('success', 'Assignment Created', `"${title}" is now ready.`);
      router.push('/dashboard/assignments');
    } catch (e: any) {
      showToast('error', 'Creation Failed', e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedClass = classes.find((c) => c.id === Number(classId));
  const selectedSubject = subjects.find((s) => s.id === Number(subjectId));

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Top navigation */}
        <div>
          <Link
            href="/dashboard/assignments"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Assignments
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            Create New Assignment
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Specify homework prompts, class targets, grading marks, and deadline
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-4">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Implement Binary Search Tree and AVL Balancing"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Target Class / Batch *
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={classId}
                      onChange={(e) => setClassId(Number(e.target.value))}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.section ? `(Sec ${c.section})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subject Course *
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={subjectId}
                      onChange={(e) => setSubjectId(Number(e.target.value))}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Instructions & Criteria *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  placeholder="Provide comprehensive task instructions, requirements, deliverables, and submission format..."
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Submission Deadline *
                  </label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Max Marks / Points
                  </label>
                  <div className="relative">
                    <Award className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={maxMarks}
                      onChange={(e) => setMaxMarks(Number(e.target.value))}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Publish Toggle */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">Publish Immediately</p>
                  <p className="text-xs text-slate-500">
                    If checked, students can see this assignment immediately.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Link
                href="/dashboard/assignments"
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Creating...' : 'Create Assignment'}
              </button>
            </div>
          </form>

          {/* Live Preview Card */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                    isPublished
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {isPublished ? 'Published' : 'Draft'}
                </span>
                <span className="text-xs font-semibold text-indigo-600">{maxMarks} Points</span>
              </div>

              <h3 className="font-semibold text-slate-900 text-sm">
                {title || 'Untitled Assignment'}
              </h3>

              <p className="text-xs text-slate-600 line-clamp-4 leading-relaxed">
                {description || 'No description entered yet...'}
              </p>

              <div className="pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                <div className="flex justify-between">
                  <span>Class:</span>
                  <span className="text-slate-800 font-medium">
                    {selectedClass ? selectedClass.name : 'Select a class'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Subject:</span>
                  <span className="text-slate-800 font-medium">
                    {selectedSubject ? `${selectedSubject.name} (${selectedSubject.code})` : 'Select a subject'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Due Date:</span>
                  <span className="text-slate-800 font-medium">
                    {deadline ? new Date(deadline).toLocaleString() : 'Not set'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
