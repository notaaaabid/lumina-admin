'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Eye, 
  Volume2, 
  CheckSquare, 
  Image as ImageIcon, 
  Shuffle, 
  ListOrdered, 
  HelpCircle, 
  Edit3, 
  X,
  Clock,
  Award
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { useToast } from '@/context/ToastContext';
import { contentService } from '@/lib/api/apiClient';
import { LearningActivity, ActivityType, SubjectType, DifficultyLevel } from '@/types';

export default function ActivitiesPage() {
  const { showToast } = useToast();

  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');

  // Create / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<LearningActivity | null>(null);
  const [activityToDelete, setActivityToDelete] = useState<LearningActivity | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectType>('English');
  const [topicTitle, setTopicTitle] = useState('Facial Expressions & Feeling Words');
  const [activityType, setActivityType] = useState<ActivityType>('multiple_choice');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [instructions, setInstructions] = useState('');
  const [contentPrompt, setContentPrompt] = useState('');
  const [optionsStr, setOptionsStr] = useState('Happy\nSad\nSurprised\nAngry');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [pointsXp, setPointsXp] = useState(40);
  const [durationMinutes, setDurationMinutes] = useState(5);
  const [status, setStatus] = useState<'published' | 'draft' | 'archived'>('published');
  const [sensoryFriendly, setSensoryFriendly] = useState(true);
  const [audioPromptAvailable, setAudioPromptAvailable] = useState(true);

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const data = await contentService.getActivities();
      setActivities(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load activities' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingActivity(null);
    setTitle('');
    setSubject('English');
    setTopicTitle('Facial Expressions & Feeling Words');
    setActivityType('multiple_choice');
    setDifficulty('beginner');
    setInstructions('Select the correct feeling word that matches the illustrated expression.');
    setContentPrompt('Which feeling shows a broad smile and bright open eyes?');
    setOptionsStr('Happy\nSad\nSurprised\nAngry');
    setCorrectAnswer('Happy');
    setPointsXp(40);
    setDurationMinutes(5);
    setStatus('published');
    setSensoryFriendly(true);
    setAudioPromptAvailable(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (act: LearningActivity) => {
    setEditingActivity(act);
    setTitle(act.title);
    setSubject(act.subject);
    setTopicTitle(act.topicTitle);
    setActivityType(act.activityType);
    setDifficulty(act.difficulty);
    setInstructions(act.instructions);
    setContentPrompt(act.contentPrompt);
    setOptionsStr(act.options ? act.options.join('\n') : '');
    setCorrectAnswer(act.correctAnswer);
    setPointsXp(act.pointsXp);
    setDurationMinutes(act.durationMinutes);
    setStatus(act.status);
    setSensoryFriendly(act.sensoryFriendly);
    setAudioPromptAvailable(act.audioPromptAvailable);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const options = optionsStr
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    try {
      if (editingActivity) {
        // Update in-memory
        setActivities((prev) =>
          prev.map((a) =>
            a.id === editingActivity.id
              ? {
                  ...a,
                  title,
                  subject,
                  topicTitle,
                  activityType,
                  difficulty,
                  instructions,
                  contentPrompt,
                  options,
                  correctAnswer,
                  pointsXp,
                  durationMinutes,
                  status,
                  sensoryFriendly,
                  audioPromptAvailable,
                }
              : a
          )
        );
        showToast({
          type: 'success',
          title: 'Activity Updated',
          message: `"${title}" has been saved successfully.`,
        });
      } else {
        const created = await contentService.createActivity({
          title,
          subject,
          topicId: 'top-1',
          topicTitle,
          activityType,
          difficulty,
          instructions,
          contentPrompt,
          options,
          correctAnswer,
          pointsXp,
          durationMinutes,
          status,
          sensoryFriendly,
          audioPromptAvailable,
        });
        setActivities((prev) => [created, ...prev]);
        showToast({
          type: 'success',
          title: 'Learning Activity Created',
          message: `"${title}" is now available in the curriculum.`,
        });
      }
      setIsModalOpen(false);
    } catch {
      showToast({ type: 'error', title: 'Failed to save activity' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!activityToDelete) return;
    try {
      await contentService.deleteActivity(activityToDelete.id);
      setActivities((prev) => prev.filter((a) => a.id !== activityToDelete.id));
      showToast({
        type: 'success',
        title: 'Activity Deleted',
        message: `"${activityToDelete.title}" has been removed.`,
      });
      setActivityToDelete(null);
    } catch {
      showToast({ type: 'error', title: 'Failed to delete activity' });
    }
  };

  const getActivityTypeBadge = (type: ActivityType) => {
    switch (type) {
      case 'multiple_choice':
        return { label: 'Multiple Choice', icon: CheckSquare, color: 'bg-sky-100 text-sky-800' };
      case 'image_choice':
        return { label: 'Image Choice', icon: ImageIcon, color: 'bg-emerald-100 text-emerald-800' };
      case 'matching':
        return { label: 'Matching Pairs', icon: Shuffle, color: 'bg-purple-100 text-purple-800' };
      case 'ordering':
        return { label: 'Step Ordering', icon: ListOrdered, color: 'bg-amber-100 text-amber-800' };
      case 'true_false':
        return { label: 'True / False', icon: HelpCircle, color: 'bg-rose-100 text-rose-800' };
      case 'simple_input':
        return { label: 'Simple Input', icon: Edit3, color: 'bg-teal-100 text-teal-800' };
      case 'audio_activity':
        return { label: 'Audio Activity', icon: Volume2, color: 'bg-indigo-100 text-indigo-800' };
    }
  };

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchesSearch =
        act.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        act.topicTitle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSubject = subjectFilter === 'all' || act.subject === subjectFilter;
      const matchesType = typeFilter === 'all' || act.activityType === typeFilter;
      const matchesDiff = difficultyFilter === 'all' || act.difficulty === difficultyFilter;

      return matchesSearch && matchesSubject && matchesType && matchesDiff;
    });
  }, [activities, searchQuery, subjectFilter, typeFilter, difficultyFilter]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Learning Activities' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Learning Activities
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage interactive micro-activities supporting all 7 sensory learning formats.
            </p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className="btn-tactile-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Activity</span>
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search activity by title or topic..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
              />
            </div>

            {/* Subject */}
            <div>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="General Knowledge">General Knowledge</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>

            {/* Activity Type Filter (All 7 types) */}
            <div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All 7 Activity Formats</option>
                <option value="multiple_choice">Multiple Choice</option>
                <option value="image_choice">Image Choice</option>
                <option value="matching">Matching</option>
                <option value="ordering">Ordering</option>
                <option value="true_false">True / False</option>
                <option value="simple_input">Simple Input</option>
                <option value="audio_activity">Audio Activity</option>
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        {/* Activities Table */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-slate-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <EmptyState
              variant="search"
              title="No activities found"
              description="Try selecting a different filter or create a new activity."
              actionText="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setSubjectFilter('all');
                setTypeFilter('all');
                setDifficultyFilter('all');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b-2 border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Activity Title</th>
                    <th className="py-3.5 px-3">Subject & Topic</th>
                    <th className="py-3.5 px-3">Type</th>
                    <th className="py-3.5 px-3">Difficulty</th>
                    <th className="py-3.5 px-3">XP Reward</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredActivities.map((act) => {
                    const typeBadge = getActivityTypeBadge(act.activityType);
                    const TypeIcon = typeBadge.icon;

                    return (
                      <tr key={act.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-5">
                          <div className="font-extrabold text-sm text-[#3C3C3C]">{act.title}</div>
                          <span className="text-[11px] text-slate-400 font-medium line-clamp-1">
                            {act.instructions}
                          </span>
                        </td>

                        <td className="py-4 px-3">
                          <span className="font-extrabold text-slate-700 block">{act.subject}</span>
                          <span className="text-[10px] text-slate-400 block">{act.topicTitle}</span>
                        </td>

                        <td className="py-4 px-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-extrabold text-[11px] ${typeBadge.color}`}>
                            <TypeIcon className="w-3.5 h-3.5" />
                            <span>{typeBadge.label}</span>
                          </span>
                        </td>

                        <td className="py-4 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700 text-[11px] capitalize">
                            {act.difficulty}
                          </span>
                        </td>

                        <td className="py-4 px-3 font-extrabold text-amber-700">
                          +{act.pointsXp} XP
                        </td>

                        <td className="py-4 px-3">
                          <StatusBadge status={act.status} size="sm" />
                        </td>

                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditModal(act)}
                              className="btn-tactile-white px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                              title="Edit Activity"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              onClick={() => setActivityToDelete(act)}
                              className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#FF4B4B] border border-rose-200 transition-all cursor-pointer"
                              title="Delete Activity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Create / Edit Activity Modal supporting all 7 Activity Types */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleFormSubmit}
            className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-2 border-slate-100 pb-3">
              <h3 className="text-xl font-extrabold text-[#3C3C3C]">
                {editingActivity ? 'Edit Learning Activity' : 'Create Learning Activity'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Title */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Recognizing Morning Expressions"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Subject Domain
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as SubjectType)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="Mathematics">Mathematics</option>
                  <option value="English">English</option>
                  <option value="General Knowledge">General Knowledge</option>
                  <option value="Life Skills">Life Skills</option>
                </select>
              </div>

              {/* Activity Type (Crucial: all 7 required) */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Activity Type Format (7 Supported)
                </label>
                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value as ActivityType)}
                  className="w-full px-3.5 py-2.5 bg-sky-50 border-2 border-sky-300 rounded-xl text-xs font-extrabold text-sky-950"
                >
                  <option value="multiple_choice">1. Multiple Choice</option>
                  <option value="image_choice">2. Image Choice</option>
                  <option value="matching">3. Matching Pairs</option>
                  <option value="ordering">4. Step Ordering</option>
                  <option value="true_false">5. True / False</option>
                  <option value="simple_input">6. Simple Input</option>
                  <option value="audio_activity">7. Audio Activity</option>
                </select>
              </div>

              {/* Topic Title */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Associated Topic
                </label>
                <input
                  type="text"
                  required
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  placeholder="e.g. Emotion Recognition"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Difficulty Tier
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              {/* Instructions */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Learner Instructions (Simplified Text & TTS Audio)
                </label>
                <textarea
                  rows={2}
                  required
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Content Prompt */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Content Prompt / Visual Asset Descriptor
                </label>
                <input
                  type="text"
                  required
                  value={contentPrompt}
                  onChange={(e) => setContentPrompt(e.target.value)}
                  placeholder="Visual prompt or audio filename description"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Options (Dynamic based on activity type) */}
              {(activityType === 'multiple_choice' ||
                activityType === 'image_choice' ||
                activityType === 'matching' ||
                activityType === 'ordering') && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                    Choice Options / Cards (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={optionsStr}
                    onChange={(e) => setOptionsStr(e.target.value)}
                    placeholder="Enter each option on a new line..."
                    className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                  />
                </div>
              )}

              {/* Correct Answer */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Correct Answer Key
                </label>
                <input
                  type="text"
                  required
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="The exact correct choice or sequence"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Points XP & Duration */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Points / XP Reward
                </label>
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={pointsXp}
                  onChange={(e) => setPointsXp(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Est. Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                  Publication Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'published' | 'draft' | 'archived')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="published">Published (Live in Mobile App)</option>
                  <option value="draft">Draft (Curriculum Review)</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* Sensory Toggles */}
              <div className="flex flex-col gap-2 pt-2 justify-center">
                <label className="flex items-center text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sensoryFriendly}
                    onChange={(e) => setSensoryFriendly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#58CC02] mr-2"
                  />
                  ASD Sensory-Friendly Certified
                </label>
                <label className="flex items-center text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={audioPromptAvailable}
                    onChange={(e) => setAudioPromptAvailable(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#1CB0F6] mr-2"
                  />
                  Text-to-Speech (TTS) Audio Prompt
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-tactile-green px-5 py-2 rounded-xl text-xs font-bold"
              >
                {editingActivity ? 'Update Activity' : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(activityToDelete)}
        onClose={() => setActivityToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete learning activity?"
        message={`Are you sure you want to delete "${activityToDelete?.title}"? This cannot be undone.`}
        confirmText="Delete Activity"
        cancelText="Cancel"
        variant="danger"
      />
    </AdminLayout>
  );
}
