'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  Layers, 
  Search, 
  Plus, 
  Sparkles, 
  Edit3, 
  X, 
  ChevronRight, 
  BookOpen 
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { contentService } from '@/lib/api/apiClient';
import { Topic, SubjectType, DifficultyLevel } from '@/types';

export default function TopicsPage() {
  const { showToast } = useToast();

  const [topics, setTopics] = useState<Topic[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // New topic form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSubject, setNewSubject] = useState<SubjectType>('Mathematics');
  const [newDifficulty, setNewDifficulty] = useState<DifficultyLevel>('beginner');

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const data = await contentService.getTopics();
      setTopics(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load topics' });
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const created = await contentService.createTopic({
        subjectId: newSubject === 'Mathematics' ? 'sub-1' : newSubject === 'English' ? 'sub-2' : newSubject === 'General Knowledge' ? 'sub-3' : 'sub-4',
        subjectName: newSubject,
        title: newTitle,
        description: newDesc,
        activitiesCount: 0,
        difficulty: newDifficulty,
        isEnabled: true,
        order: topics.length + 1,
      });

      setTopics((prev) => [created, ...prev]);
      showToast({
        type: 'success',
        title: 'New Topic Created',
        message: `Topic "${newTitle}" has been added to ${newSubject}.`,
      });
      setIsCreateOpen(false);
      setNewTitle('');
      setNewDesc('');
    } catch {
      showToast({ type: 'error', title: 'Could not create topic' });
    }
  };

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSubject = selectedSubject === 'all' || t.subjectName === selectedSubject;
      return matchesSearch && matchesSubject;
    });
  }, [topics, searchQuery, selectedSubject]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Topics' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Curriculum Topics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Structured modules grouped under core subject domains for sensory-friendly learning.
            </p>
          </div>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="btn-tactile-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Topic</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full sm:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic titles..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
            />
          </div>

          <div className="w-full sm:w-auto">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full sm:w-56 px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
            >
              <option value="all">All Subject Areas</option>
              <option value="Mathematics">Mathematics</option>
              <option value="English">English</option>
              <option value="General Knowledge">General Knowledge</option>
              <option value="Life Skills">Life Skills</option>
            </select>
          </div>
        </div>

        {/* Topics List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTopics.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                variant="search"
                title="No topics match your query"
                description="Try selecting another subject domain or clearing your search keywords."
                actionText="Reset Filter"
                onAction={() => {
                  setSearchQuery('');
                  setSelectedSubject('all');
                }}
              />
            </div>
          ) : (
            filteredTopics.map((topic) => (
              <div
                key={topic.id}
                className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4 hover:border-[#1CB0F6] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {topic.subjectName}
                    </span>
                    <span className="text-[11px] font-extrabold capitalize text-slate-400">
                      {topic.difficulty}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[#3C3C3C] leading-snug">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium line-clamp-2">
                    {topic.description}
                  </p>
                </div>

                <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#1CB0F6]">
                    {topic.activitiesCount} Activities
                  </span>

                  <Link
                    href={`/admin/activities?topic=${encodeURIComponent(topic.title)}`}
                    className="btn-tactile-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <span>Activities</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create Topic Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleCreateTopic}
            className="bg-white rounded-3xl border-2 border-slate-200 p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Create Learning Topic</h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Parent Subject</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value as SubjectType)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="General Knowledge">General Knowledge</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Topic Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Visual Number Bonds (1 to 20)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Difficulty Tier</label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as DifficultyLevel)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="beginner">Beginner (Foundational)</option>
                <option value="intermediate">Intermediate (Developing)</option>
                <option value="advanced">Advanced (Mastery)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Topic Description</label>
              <textarea
                rows={3}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Brief pedagogical summary of learning outcomes..."
                className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-tactile-green px-5 py-2 rounded-xl text-xs font-bold"
              >
                Create Topic
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
