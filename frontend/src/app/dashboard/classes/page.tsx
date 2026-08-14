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
import { ClassItem } from '@/types';
import { GraduationCap, Plus, Edit2, Trash2 } from 'lucide-react';

export default function ClassesPage() {
  const { role } = useAuth();
  const { showToast } = useToast();

  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [name, setName] = useState('');
  const [section, setSection] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deletingClass, setDeletingClass] = useState<ClassItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const data = await api.getClasses();
      setClasses(data);
    } catch (e: any) {
      showToast('error', 'Failed to load classes', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const openCreateModal = () => {
    setEditingClass(null);
    setName('');
    setSection('');
    setIsModalOpen(true);
  };

  const openEditModal = (cls: ClassItem) => {
    setEditingClass(cls);
    setName(cls.name);
    setSection(cls.section || '');
    setIsModalOpen(true);
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('warning', 'Validation', 'Class name is required.');
      return;
    }

    try {
      setSaving(true);
      if (editingClass) {
        await api.updateClass(editingClass.id, { name, section });
        showToast('success', 'Class Updated', `${name} has been updated.`);
      } else {
        await api.createClass({ name, section });
        showToast('success', 'Class Created', `Class ${name} has been added.`);
      }

      setIsModalOpen(false);
      fetchClasses();
    } catch (e: any) {
      showToast('error', 'Failed to save class', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClass = async () => {
    if (!deletingClass) return;
    try {
      setIsDeleting(true);
      await api.deleteClass(deletingClass.id);
      showToast('success', 'Class Deleted', `${deletingClass.name} has been deleted.`);
      setDeletingClass(null);
      fetchClasses();
    } catch (e: any) {
      showToast('error', 'Failed to delete class', e.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredClasses = classes.filter((c) => {
    return (
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.section && c.section.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-indigo-600" /> Classes & Sections
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Organize academic cohorts, grades, and section groups
            </p>
          </div>

          {role === 'Admin' && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Class
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <SearchFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search classes by name or section..."
          />
          <div className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing {filteredClasses.length} of {classes.length} classes
          </div>
        </div>

        {/* Classes Cards Grid */}
        {loading ? (
          <TableSkeleton rows={4} cols={3} />
        ) : filteredClasses.length === 0 ? (
          <EmptyState
            title="No Classes Found"
            description={
              searchTerm
                ? 'No classes matching your search.'
                : 'No classes have been added yet.'
            }
            actionLabel={role === 'Admin' ? 'Add Class' : undefined}
            onAction={role === 'Admin' ? openCreateModal : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClasses.map((cls) => (
              <div
                key={cls.id}
                className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-xs">
                      ID #{cls.id}
                    </span>
                    {cls.section && (
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-medium text-xs">
                        Section {cls.section}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">
                    {cls.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {cls.section ? `Section: ${cls.section}` : 'General Cohort'}
                  </p>
                </div>

                {role === 'Admin' && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1">
                    <button
                      onClick={() => openEditModal(cls)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Edit class"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeletingClass(cls)}
                      className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete class"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingClass ? 'Edit Class' : 'Create New Class'}
          description={
            editingClass
              ? `Update class details for ${editingClass.name}`
              : 'Add a new classroom or cohort'
          }
        >
          <form onSubmit={handleSaveClass} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Class Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Computer Science - Grade 10"
                required
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Section / Batch
              </label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g. Section A"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                {saving ? 'Saving...' : editingClass ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={!!deletingClass}
          onClose={() => setDeletingClass(null)}
          onConfirm={handleDeleteClass}
          title="Delete Class"
          message={`Are you sure you want to delete class "${deletingClass?.name}"?`}
          confirmLabel="Delete Class"
          isDestructive
          isLoading={isDeleting}
        />
      </div>
    </DashboardLayout>
  );
}
