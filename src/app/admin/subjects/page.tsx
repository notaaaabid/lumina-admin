'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  Layers, 
  Sparkles, 
  Check, 
  Power, 
  Edit3, 
  Plus, 
  Calculator, 
  Compass, 
  HeartHandshake,
  X
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { contentService } from '@/lib/api/apiClient';
import { Subject, SubjectType } from '@/types';

export default function SubjectsPage() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    try {
      const data = await contentService.getSubjects();
      setSubjects(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load subjects' });
    }
  };

  const handleToggle = async (id: string, current: boolean) => {
    try {
      const updated = await contentService.toggleSubject(id, !current);
      setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
      showToast({
        type: updated.isEnabled ? 'success' : 'warning',
        title: `Subject ${updated.isEnabled ? 'Enabled' : 'Disabled'}`,
        message: `${updated.name} has been ${updated.isEnabled ? 'activated' : 'deactivated'} in the mobile app.`,
      });
    } catch {
      showToast({ type: 'error', title: 'Error updating subject status' });
    }
  };

  const getSubjectIcon = (name: SubjectType) => {
    switch (name) {
      case 'Mathematics':
        return <Calculator className="w-8 h-8 text-[#1CB0F6]" />;
      case 'English':
        return <BookOpen className="w-8 h-8 text-[#58CC02]" />;
      case 'General Knowledge':
        return <Compass className="w-8 h-8 text-[#FFC800]" />;
      case 'Life Skills':
        return <HeartHandshake className="w-8 h-8 text-[#CE82FF]" />;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Subjects' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Learning Subjects
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Core ASD curriculum domains configured for multi-modal instruction and micro-lessons.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/topics"
              className="btn-tactile-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <Layers className="w-4 h-4 text-slate-500" />
              <span>Browse All Topics</span>
            </Link>
          </div>
        </div>

        {/* Subjects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subjects.map((subj) => (
            <div
              key={subj.id}
              className={`bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-300 p-6 shadow-sm space-y-4 transition-all ${
                !subj.isEnabled ? 'opacity-60 bg-slate-50' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                    {getSubjectIcon(subj.name)}
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-[#3C3C3C]">{subj.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        subj.isEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {subj.isEnabled ? 'Active in App' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Toggle Switch */}
                <button
                  onClick={() => handleToggle(subj.id, subj.isEnabled)}
                  className={`p-2 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                    subj.isEnabled 
                      ? 'bg-emerald-50 text-[#46A302] border-emerald-200 hover:bg-emerald-100' 
                      : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                  }`}
                  title={subj.isEnabled ? 'Disable Subject' : 'Enable Subject'}
                >
                  <Power className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {subj.description}
              </p>

              <div className="pt-2 border-t-2 border-slate-100 flex items-center justify-between text-xs">
                <div className="flex gap-4 font-bold text-slate-500">
                  <span>{subj.topicsCount} Topics</span>
                  <span>•</span>
                  <span>{subj.activitiesCount} Activities</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingSubject(subj)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#1CB0F6] hover:bg-sky-50 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <Link
                    href={`/admin/topics?subject=${subj.name}`}
                    className="text-[#1CB0F6] font-extrabold hover:underline"
                  >
                    Manage Topics →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Subject Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Edit Subject Domain</h3>
              <button onClick={() => setEditingSubject(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Subject Title</label>
              <input
                type="text"
                disabled
                value={editingSubject.name}
                className="w-full px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Description</label>
              <textarea
                rows={3}
                defaultValue={editingSubject.description}
                className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingSubject(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  showToast({ type: 'success', title: 'Subject Updated' });
                  setEditingSubject(null);
                }}
                className="btn-tactile-green px-4 py-2 rounded-xl text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
