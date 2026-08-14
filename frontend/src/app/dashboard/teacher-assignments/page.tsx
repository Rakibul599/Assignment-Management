'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TableSkeleton } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { TeacherAssignment, User, ClassItem, SubjectItem } from '@/types';
import { UserCheck, Plus, Trash2, GraduationCap, BookOpen, User as UserIcon } from 'lucide-react';

export default function TeacherAssignmentsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();

  const [allocations, setAllocations] = useState<TeacherAssignment[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | ''>('');
  const [selectedClassId, setSelectedClassId] = useState<number | ''>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);

  // Delete
  const [deletingItem, setDeletingItem] = useState<TeacherAssignment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allAlloc, allUsers, allClasses, allSubjects] = await Promise.all([
        api.getTeacherAssignments(),
        api.getUsers(),
        api.getClasses(),
        api.getSubjects(),
      ]);
      setAllocations(allAlloc);
      setTeachers(allUsers.filter((u) => u.role === 'Teacher' || u.role === 'Admin'));
      setClasses(allClasses);
      setSubjects(allSubjects);
    } catch (e: any) {
      showToast('error', 'Failed to load teacher assignments', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setSelectedTeacherId(teachers.length > 0 ? teachers[0].id : '');
    setSelectedClassId(classes.length > 0 ? classes[0].id : '');
    setSelectedSubjectId(subjects.length > 0 ? subjects[0].id : '');
    setIsModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherId || !selectedClassId || !selectedSubjectId) {
      showToast('warning', 'Incomplete Form', 'Please select Teacher, Class, and Subject.');
      return;
    }

    try {
      setSaving(true);
      await api.createTeacherAssignment({
        teacherId: Number(selectedTeacherId),
        classId: Number(selectedClassId),
        subjectId: Number(selectedSubjectId),
      });
      showToast('success', 'Teacher Assigned', 'Course allocation created successfully.');
      setIsModalOpen(false);
      fetchData();
    } catch (e: any) {
      showToast('error', 'Assignment Failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      setIsDeleting(true);
      await api.deleteTeacherAssignment(deletingItem.id);
      showToast('success', 'Allocation Deleted', 'Teacher assignment removed.');
      setDeletingItem(null);
      fetchData();
    } catch (e: any) {
      showToast('error', 'Failed to remove', e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <UserCheck className="h-6 w-6 text-indigo-600" /> Teacher Allocations
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Assign faculty instructors to specific classes and course subjects
            </p>
          </div>

          {role === 'Admin' && (
            <button
              type="button"
              onClick={openCreateModal}
              disabled={teachers.length === 0 || classes.length === 0 || subjects.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Assign Teacher
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : allocations.length === 0 ? (
          <EmptyState
            title="No Teacher Allocations"
            description="No teachers have been assigned to classes and subjects yet."
            actionLabel={role === 'Admin' ? 'Assign Teacher' : undefined}
            onAction={role === 'Admin' ? openCreateModal : undefined}
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">Teacher</th>
                    <th className="px-6 py-3">Class</th>
                    <th className="px-6 py-3">Subject</th>
                    {role === 'Admin' && <th className="px-6 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allocations.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-700 font-semibold text-xs">
                            <UserIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">
                              {item.teacherName || `Teacher #${item.teacherId}`}
                            </p>
                            <p className="text-xs text-slate-400">ID #{item.teacherId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-medium text-xs">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {item.className || `Class #${item.classId}`}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700 font-medium text-xs">
                          <BookOpen className="h-3.5 w-3.5" />
                          {item.subjectName || `Subject #${item.subjectId}`}
                        </span>
                      </td>
                      {role === 'Admin' && (
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => setDeletingItem(item)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Remove assignment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Assign Teacher to Class & Subject"
          description="Link an instructor to teach a specific course in a class section"
        >
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Teacher *
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(Number(e.target.value))}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Class *
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(Number(e.target.value))}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section ? `(${c.section})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Subject *
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors disabled:opacity-50"
              >
                {saving ? 'Assigning...' : 'Assign Teacher'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Dialog */}
        <ConfirmDialog
          isOpen={!!deletingItem}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleDelete}
          title="Remove Teacher Allocation"
          message={`Are you sure you want to remove ${deletingItem?.teacherName} from teaching ${deletingItem?.subjectName} for ${deletingItem?.className}?`}
          confirmLabel="Remove"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
