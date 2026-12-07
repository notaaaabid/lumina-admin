'use client';

import React, { useState, useEffect } from 'react';
import { 
  ClipboardCheck, 
  Search, 
  Plus, 
  Copy, 
  Trash2, 
  Eye, 
  Archive, 
  Clock, 
  Award, 
  CheckCircle2, 
  X,
  FileQuestion
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { useToast } from '@/context/ToastContext';
import { contentService } from '@/lib/api/apiClient';
import { Assessment } from '@/types';

export default function AssessmentsPage() {
  const { showToast } = useToast();

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);
  const [itemToDelete, setItemToDelete] = useState<Assessment | null>(null);

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    setIsLoading(true);
    try {
      const data = await contentService.getAssessments();
      setAssessments(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load assessments' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDuplicate = async (ass: Assessment) => {
    try {
      const copy = await contentService.duplicateAssessment(ass.id);
      setAssessments((prev) => [copy, ...prev]);
      showToast({
        type: 'success',
        title: 'Assessment Duplicated',
        message: `Created draft copy: "${copy.title}"`,
      });
    } catch {
      showToast({ type: 'error', title: 'Failed to duplicate assessment' });
    }
  };

  const handleArchive = (ass: Assessment) => {
    setAssessments((prev) =>
      prev.map((a) => (a.id === ass.id ? { ...a, status: a.status === 'archived' ? 'active' : 'archived' } : a))
    );
    showToast({
      type: 'info',
      title: 'Assessment Status Toggled',
      message: `"${ass.title}" status updated.`,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      await contentService.deleteAssessment(itemToDelete.id);
      setAssessments((prev) => prev.filter((a) => a.id !== itemToDelete.id));
      showToast({
        type: 'success',
        title: 'Assessment Deleted',
        message: `"${itemToDelete.title}" removed.`,
      });
      setItemToDelete(null);
    } catch {
      showToast({ type: 'error', title: 'Delete failed' });
    }
  };

  const filteredAssessments = assessments.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Assessments' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Assessment Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Standardized diagnostic instruments and periodic progress checks for ASD learners.
            </p>
          </div>
          <button
            onClick={() => {
              showToast({
                type: 'info',
                title: 'New Assessment Flow',
                message: 'Select items from Question Bank to compile an assessment.',
              });
            }}
            className="btn-tactile-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Assessment</span>
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex items-center gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assessment title or subject..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
            />
          </div>
        </div>

        {/* Assessments List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAssessments.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                variant="search"
                title="No assessments found"
                description="Try another search term or create a new assessment."
              />
            </div>
          ) : (
            filteredAssessments.map((ass) => (
              <div
                key={ass.id}
                className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4 hover:border-emerald-300 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {ass.subject}
                    </span>
                    <StatusBadge status={ass.status} size="sm" />
                  </div>

                  <h3 className="text-base font-extrabold text-[#3C3C3C] leading-snug">
                    {ass.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Topic: {ass.topicTitle}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block">QUESTIONS</span>
                      <span className="font-extrabold text-slate-800">{ass.numberOfQuestions} items</span>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                      <span className="text-[10px] font-bold text-slate-400 block">DURATION</span>
                      <span className="font-extrabold text-slate-800">{ass.durationMinutes} mins</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400 font-bold">
                    Created {ass.createdDate}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedAssessment(ass)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-sky-50 text-[#1CB0F6] transition-colors"
                      title="View Questions List"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(ass)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                      title="Duplicate Assessment"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleArchive(ass)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                      title="Archive / Unarchive"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setItemToDelete(ass)}
                      className="p-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[#FF4B4B] transition-colors"
                      title="Delete Assessment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Assessment Question List Modal */}
      {selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 max-w-xl w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">{selectedAssessment.title}</h3>
                <span className="text-xs font-bold text-slate-400">
                  {selectedAssessment.subject} • {selectedAssessment.durationMinutes} minutes • Passing Score: {selectedAssessment.passingScore}%
                </span>
              </div>
              <button
                onClick={() => setSelectedAssessment(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                Question Items in this Assessment ({selectedAssessment.questions.length})
              </h4>

              {selectedAssessment.questions.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#3C3C3C]">
                      Q{idx + 1}. {q.prompt}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      +{q.xp} XP
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 font-medium">
                    <strong className="text-slate-800">Correct Answer:</strong> {q.correctAnswer}
                  </div>
                  {q.explanation && (
                    <div className="text-[11px] text-slate-500 italic">
                      {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t-2 border-slate-100">
              <button
                onClick={() => setSelectedAssessment(null)}
                className="btn-tactile-white px-5 py-2 rounded-xl text-xs font-bold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(itemToDelete)}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete assessment instrument?"
        message={`Are you sure you want to delete "${itemToDelete?.title}"? Historical scores will remain, but new attempts will be blocked.`}
        confirmText="Delete Assessment"
        cancelText="Cancel"
        variant="danger"
      />
    </AdminLayout>
  );
}
