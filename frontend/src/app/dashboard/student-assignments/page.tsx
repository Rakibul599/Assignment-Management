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
import { formatDate, getDaysRemaining, isDeadlinePassed } from '@/lib/utils';
import { Assignment, Submission } from '@/types';
import Link from 'next/link';
import {
  FileText,
  Clock,
  AlertTriangle,
  GraduationCap,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

export default function StudentAssignmentsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [assignList, mySubs] = await Promise.all([
          api.getAssignments(),
          api.getMySubmissions(),
        ]);
        setAssignments(assignList);
        setSubmissions(mySubs);
      } catch (e: any) {
        showToast('error', 'Error loading assignments', e.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredAssignments = assignments.filter((a) => {
    const mySub = submissions.find((s) => s.assignmentId === a.id);
    const isSubmitted = !!mySub;
    const isGraded = mySub?.status === 'Graded';

    const matchesSearch =
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.className && a.className.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (a.subjectName && a.subjectName.toLowerCase().includes(searchTerm.toLowerCase()));

    let matchesFilter = true;
    if (filterState === 'PENDING') matchesFilter = !isSubmitted;
    else if (filterState === 'SUBMITTED') matchesFilter = isSubmitted && !isGraded;
    else if (filterState === 'GRADED') matchesFilter = isGraded;

    return matchesSearch && matchesFilter;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-6 w-6 text-indigo-600" /> My Course Assignments
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              View active homework tasks, turn in your solutions, and check teacher grades
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search assignments by title or course..."
            filterValue={filterState}
            onFilterChange={setFilterState}
            filterOptions={[
              { label: 'Pending Submission', value: 'PENDING' },
              { label: 'Submitted', value: 'SUBMITTED' },
              { label: 'Graded', value: 'GRADED' },
            ]}
            filterLabel="All Assignments"
          />
          <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing {filteredAssignments.length} assignments
          </div>
        </div>

        {/* Cards Grid */}
        {loading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            title="No Assignments Available"
            description={
              searchTerm
                ? 'No assignments matched your search query.'
                : "You don't have any pending assignments for your enrolled courses right now."
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAssignments.map((a) => {
              const mySub = submissions.find((s) => s.assignmentId === a.id);
              const remaining = getDaysRemaining(a.deadline);

              return (
                <div
                  key={a.id}
                  className="rounded-xl border border-slate-200 bg-white shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5">
                    {/* Header badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${
                          remaining.isExpired
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {remaining.label}
                      </span>
                      <span className="text-xs font-semibold text-indigo-600">{a.maxMarks} Points</span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                      {a.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                      {a.description}
                    </p>

                    {/* Metadata */}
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
                    </div>
                  </div>

                  {/* Submission Status & Action */}
                  <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                    <div>
                      {mySub ? (
                        <div className="flex items-center gap-2">
                          <SubmissionStatusBadge status={mySub.status} />
                          {mySub.marks !== null && mySub.marks !== undefined && (
                            <span className="text-xs font-bold text-slate-900">
                              {mySub.marks}/{a.maxMarks}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-amber-700 font-medium flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <AlertTriangle className="h-3.5 w-3.5" /> Pending
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/dashboard/student-assignments/${a.id}`}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs transition-colors flex items-center gap-1"
                    >
                      {mySub ? 'View Details' : 'Submit'} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
