'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { api } from '@/lib/api';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SearchFilter } from '@/components/common/SearchFilter';
import { Modal } from '@/components/common/Modal';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TableSkeleton } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { SubjectItem } from '@/types';
import { BookOpen, Plus, Edit2, Trash2 } from 'lucide-react';

export default function SubjectsPage() {
  const { role } = useAuth();
  const { showToast } = useToast();

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<SubjectItem | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deletingSubject, setDeletingSubject] = useState<SubjectItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const data = await api.getSubjects();
      setSubjects(data);
    } catch (e: any) {
      showToast('error', 'Failed to load subjects', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const openCreateModal = () => {
    setEditingSubject(null);
    setName('');
    setCode('');
    setDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (sub: SubjectItem) => {
    setEditingSubject(sub);
    setName(sub.name);
    setCode(sub.code);
    setDescription(sub.description || '');
    setIsModalOpen(true);
  };

  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      showToast('warning', 'Validation Error', 'Subject name and code are required.');
      return;
    }

    try {
      setSaving(true);
      if (editingSubject) {
        await api.updateSubject(editingSubject.id, { name, code, description });
        showToast('success', 'Subject Updated', `${name} (${code}) has been updated.`);
      } else {
        await api.createSubject({ name, code, description });
        showToast('success', 'Subject Created', `Subject ${name} added.`);
      }

      setIsModalOpen(false);
      fetchSubjects();
    } catch (e: any) {
      showToast('error', 'Failed to save subject', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async () => {
    if (!deletingSubject) return;
    try {
      setIsDeleting(true);
      await api.deleteSubject(deletingSubject.id);
      showToast('success', 'Subject Deleted', `${deletingSubject.name} was deleted.`);
      setDeletingSubject(null);
      fetchSubjects();
    } catch (e: any) {
      showToast('error', 'Failed to delete subject', e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredSubjects = subjects.filter((s) => {
    return (
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-indigo-600" /> Subjects Catalog
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Curriculum disciplines, course codes, and subject descriptions
            </p>
          </div>

          {role === 'Admin' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Subject
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search subjects by name or code..."
          />
          <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing {filteredSubjects.length} of {subjects.length} subjects
          </div>
        </div>

        {/* Subjects Grid */}
        {loading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : filteredSubjects.length === 0 ? (
          <EmptyState
            title="No Subjects Found"
            description={
              searchTerm
                ? 'No subjects matched your search.'
                : 'No course subjects added to the catalog yet.'
            }
            actionLabel={role === 'Admin' ? 'Add Subject' : undefined}
            onAction={role === 'Admin' ? openCreateModal : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubjects.map((sub) => (
              <div
                key={sub.id}
                className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-mono font-semibold text-xs border border-indigo-100">
                      {sub.code}
                    </span>
                    <span className="text-xs text-slate-400">ID #{sub.id}</span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                    {sub.description || 'No subject syllabus description provided.'}
                  </p>
                </div>

                {role === 'Admin' && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1">
                    <button
                      onClick={() => openEditModal(sub)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Edit subject"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeletingSubject(sub)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete subject"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
          description={
            editingSubject
              ? `Update details for ${editingSubject.name}`
              : 'Add a new curriculum course subject'
          }
        >
          <form onSubmit={handleSaveSubject} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Database Management Systems"
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CS-402"
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description / Syllabus
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Brief course objectives and syllabus..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              />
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
                {saving ? 'Saving...' : editingSubject ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Dialog */}
        <ConfirmDialog
          isOpen={!!deletingSubject}
          onClose={() => setDeletingSubject(null)}
          onConfirm={handleDeleteSubject}
          title="Delete Subject"
          message={`Are you sure you want to remove subject "${deletingSubject?.name}" (${deletingSubject?.code})?`}
          confirmLabel="Delete Subject"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
