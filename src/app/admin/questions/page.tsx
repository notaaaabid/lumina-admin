'use client';

import React, { useState } from 'react';
import { 
  HelpCircle, 
  Search, 
  Plus, 
  Filter, 
  CheckSquare, 
  X, 
  Trash2, 
  Award,
  Sparkles
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { mockQuestions } from '@/lib/mock-data/mockData';
import { Question, SubjectType, DifficultyLevel } from '@/types';

export default function QuestionsPage() {
  const { showToast } = useToast();
  const [questions, setQuestions] = useState<Question[]>(mockQuestions);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New question form state
  const [prompt, setPrompt] = useState('');
  const [subject, setSubject] = useState<SubjectType>('Mathematics');
  const [topicTitle, setTopicTitle] = useState('Visual Number Bonds');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [optionsStr, setOptionsStr] = useState('Option A\nOption B\nOption C\nOption D');

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const newQ: Question = {
      id: `q-${Date.now()}`,
      subject,
      topicTitle,
      prompt,
      type: 'multiple_choice',
      options: optionsStr.split('\n').filter(Boolean),
      correctAnswer,
      explanation,
      difficulty,
      xp: 20,
    };

    setQuestions([newQ, ...questions]);
    showToast({
      type: 'success',
      title: 'Question Added to Question Bank',
      message: 'New diagnostic item is available for assessments.',
    });
    setIsModalOpen(false);
    setPrompt('');
    setCorrectAnswer('');
    setExplanation('');
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch =
      q.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.topicTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSub = subjectFilter === 'all' || q.subject === subjectFilter;
    return matchesSearch && matchesSub;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Questions' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Question Bank
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Repository of prompt items used in periodic evaluations and assessments.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-tactile-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question</span>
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
              placeholder="Search prompts or explanations..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
            />
          </div>

          <div className="w-full sm:w-auto">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full sm:w-56 px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
            >
              <option value="all">All Subjects</option>
              <option value="Mathematics">Mathematics</option>
              <option value="English">English</option>
              <option value="General Knowledge">General Knowledge</option>
              <option value="Life Skills">Life Skills</option>
            </select>
          </div>
        </div>

        {/* Questions Cards */}
        <div className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <EmptyState
              variant="search"
              title="No questions found"
              description="Try adjusting your search keywords or subject selection."
            />
          ) : (
            filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {q.subject}
                      </span>
                      <span className="text-xs font-bold text-slate-400">• {q.topicTitle}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-50 text-[#1CB0F6] capitalize">
                        {q.difficulty}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#3C3C3C] pt-1">
                      {q.prompt}
                    </h3>
                  </div>
                  <span className="text-xs font-black text-amber-600 shrink-0">+{q.xp} XP</span>
                </div>

                {q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, idx) => {
                      const isCorrect = opt === q.correctAnswer;
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between ${
                            isCorrect
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrect && (
                            <span className="text-[10px] uppercase font-black text-[#46A302]">Correct Key</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {q.explanation && (
                  <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <strong>Clinical Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleCreateQuestion}
            className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Add Question to Bank</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectType)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold"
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
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Question Prompt</label>
              <textarea
                rows={2}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What is the question for the student?"
                className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Choices (1 per line)</label>
              <textarea
                rows={3}
                value={optionsStr}
                onChange={(e) => setOptionsStr(e.target.value)}
                className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Correct Answer</label>
              <input
                type="text"
                required
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">Explanation</label>
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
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
                Save to Bank
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
