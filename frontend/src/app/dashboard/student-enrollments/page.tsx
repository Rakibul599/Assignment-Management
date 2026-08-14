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
import { StudentEnrollment, User, ClassItem } from '@/types';
import { UserPlus, Plus, Trash2, GraduationCap, Mail, User as UserIcon } from 'lucide-react';

export default function StudentEnrollmentsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();

  const [enrollments, setEnrollments] = useState<StudentEnrollment[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | ''>('');
  const [selectedClassId, setSelectedClassId] = useState<number | ''>('');
  const [saving, setSaving] = useState(false);

  // Delete
  const [deletingItem, setDeletingItem] = useState<StudentEnrollment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allEnr, allUsers, allClasses] = await Promise.all([
        api.getStudentEnrollments(),
        api.getUsers(),
        api.getClasses(),
      ]);
      setEnrollments(allEnr);
      setStudents(allUsers.filter((u) => u.role === 'Student'));
      setClasses(allClasses);
    } catch (e: any) {
      showToast('error', 'Failed to load enrollments', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setSelectedStudentId(students.length > 0 ? students[0].id : '');
    setSelectedClassId(classes.length > 0 ? classes[0].id : '');
    setIsModalOpen(true);
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedClassId) {
      showToast('warning', 'Validation', 'Please select both Student and Class.');
      return;
    }

    try {
      setSaving(true);
      await api.createStudentEnrollment({
        studentId: Number(selectedStudentId),
        classId: Number(selectedClassId),
      });
      showToast('success', 'Student Enrolled', 'Student successfully enrolled into class.');
      setIsModalOpen(false);
      fetchData();
    } catch (e: any) {
      showToast('error', 'Enrollment Failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    try {
      setIsDeleting(true);
      await api.deleteStudentEnrollment(deletingItem.id);
      showToast('success', 'Enrollment Removed', `${deletingItem.studentName} un-enrolled.`);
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
              <UserPlus className="h-6 w-6 text-indigo-600" /> Student Enrollments
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Enroll students into their respective classroom batches and cohorts
            </p>
          </div>

          {role === 'Admin' && (
            <button
              type="button"
              onClick={openCreateModal}
              disabled={students.length === 0 || classes.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Enroll Student
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : enrollments.length === 0 ? (
          <EmptyState
            title="No Student Enrollments"
            description="No students have been enrolled into any classes yet."
            actionLabel={role === 'Admin' ? 'Enroll Student' : undefined}
            onAction={role === 'Admin' ? openCreateModal : undefined}
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Email</th>
                    <th className="px-6 py-3">Class Enrolled</th>
                    {role === 'Admin' && <th className="px-6 py-3 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold text-xs">
                            <UserIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">
                              {item.studentName || `Student #${item.studentId}`}
                            </p>
                            <p className="text-xs text-slate-400">ID #{item.studentId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 text-xs">
                        <span className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {item.studentEmail || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-medium text-xs">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {item.className || `Class #${item.classId}`}
                        </span>
                      </td>
                      {role === 'Admin' && (
                        <td className="px-6 py-3.5 text-right">
                          <button
                            onClick={() => setDeletingItem(item)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Remove enrollment"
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
          title="Enroll Student in Class"
          description="Add a student to a class roster to give them access to assignments"
        >
          <form onSubmit={handleEnroll} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Student *
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(Number(e.target.value))}
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.email})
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
                {saving ? 'Enrolling...' : 'Enroll Student'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Dialog */}
        <ConfirmDialog
          isOpen={!!deletingItem}
          onClose={() => setDeletingItem(null)}
          onConfirm={handleDelete}
          title="Remove Enrollment"
          message={`Are you sure you want to remove ${deletingItem?.studentName} from ${deletingItem?.className}?`}
          confirmLabel="Remove"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
