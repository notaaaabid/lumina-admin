'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Users,
  Flame,
  Sparkles,
  Award,
  Target,
  Clock,
  Calendar,
  CheckCircle2,
  TrendingUp,
  BrainCircuit,
  Heart,
  Volume2,
  Eye,
  Sliders,
  ShieldAlert,
  ArrowLeft,
  MessageSquare,
  Star,
  Activity,
  AlertCircle
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/context/ToastContext';
import { studentsService } from '@/lib/api/apiClient';
import { Student } from '@/types';

type TabKey = 
  | 'overview' 
  | 'learning_profile' 
  | 'assessments' 
  | 'subjects' 
  | 'history' 
  | 'progress' 
  | 'ai_recommendations' 
  | 'sessions' 
  | 'feedback';

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  
  const studentId = params?.id as string;
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await studentsService.getById(studentId);
        if (!data) {
          // fallback to first student for demo resilience
          const all = await studentsService.getAll();
          setStudent(all[0] || null);
        } else {
          setStudent(data);
        }
      } catch {
        showToast({ type: 'error', title: 'Could not load student profile' });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [studentId, showToast]);

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingSkeleton type="profile" />
      </AdminLayout>
    );
  }

  if (!student) {
    return (
      <AdminLayout>
        <EmptyState
          title="Student Not Found"
          description="The requested student profile could not be located in the system."
          actionText="Back to Students"
          onAction={() => router.push('/admin/students')}
        />
      </AdminLayout>
    );
  }

  // Radar data for Subject Performance
  const subjectRadarData = [
    { subject: 'Mathematics', score: student.subjectProgress.Mathematics },
    { subject: 'English', score: student.subjectProgress.English },
    { subject: 'General Knowledge', score: student.subjectProgress['General Knowledge'] },
    { subject: 'Life Skills', score: student.subjectProgress['Life Skills'] },
  ];

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: 'overview', label: 'Overview', icon: Users },
    { key: 'learning_profile', label: 'Learning Profile', icon: Sliders },
    { key: 'assessments', label: 'Assessments', icon: CheckCircle2 },
    { key: 'subjects', label: 'Subject Performance', icon: Activity },
    { key: 'history', label: 'Activity History', icon: Clock },
    { key: 'progress', label: 'Progress & Goals', icon: TrendingUp },
    { key: 'ai_recommendations', label: 'AI Recommendations', icon: BrainCircuit },
    { key: 'sessions', label: 'Teacher Sessions', icon: Calendar },
    { key: 'feedback', label: 'Feedback & Notes', icon: MessageSquare },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <Breadcrumbs
          items={[
            { label: 'Students', href: '/admin/students' },
            { label: student.name },
          ]}
        />

        {/* Hero Card with Gamified XP & Streak */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Student Identity */}
            <div className="flex items-center gap-5">
              <UserAvatar name={student.name} src={student.avatar} size="xl" />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
                    {student.name}
                  </h1>
                  <StatusBadge status={student.status} size="sm" />
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  {student.age} years old • {student.learningLevel} • Guardian: {student.guardianName} ({student.guardianContact})
                </p>
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {student.subjects.map((sub) => (
                    <span
                      key={sub}
                      className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Gamification Stats: Streak, XP, Overall Progress */}
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              {/* Streak */}
              <div className="bg-orange-50 border-2 border-orange-200 border-b-4 border-b-[#D97F00] px-4 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF9600] text-white flex items-center justify-center shadow-xs">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-orange-950 leading-none">
                    {student.streakDays} Days
                  </div>
                  <div className="text-[11px] font-bold text-orange-700 mt-0.5">Learning Streak</div>
                </div>
              </div>

              {/* Total XP */}
              <div className="bg-amber-50 border-2 border-amber-200 border-b-4 border-b-[#D9A300] px-4 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFC800] text-slate-900 flex items-center justify-center shadow-xs">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-amber-950 leading-none">
                    {student.totalXp.toLocaleString()} XP
                  </div>
                  <div className="text-[11px] font-bold text-amber-700 mt-0.5">Experience Points</div>
                </div>
              </div>

              {/* Completed Activities */}
              <div className="bg-emerald-50 border-2 border-emerald-200 border-b-4 border-b-[#46A302] px-4 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#58CC02] text-white flex items-center justify-center shadow-xs">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-emerald-950 leading-none">
                    {student.completedActivitiesCount}
                  </div>
                  <div className="text-[11px] font-bold text-emerald-700 mt-0.5">Completed Tasks</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b-2 border-slate-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1CB0F6] text-white border-b-4 border-[#1899D6] shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border-2 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panels */}
        <div className="space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Current Learning Goal */}
              <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#CE82FF] flex items-center justify-center">
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#3C3C3C]">Current Learning Objective</h3>
                      <p className="text-xs text-slate-500 font-medium">Individualized Education Goal (Target: {student.currentGoal.targetDate})</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                    {student.currentGoal.category}
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-extrabold text-[#3C3C3C]">{student.currentGoal.title}</span>
                    <span className="text-xs font-black text-[#58CC02]">{student.currentGoal.progressPercentage}% Complete</span>
                  </div>
                  <ProgressBar progress={student.currentGoal.progressPercentage} color="green" size="md" />
                </div>

                {/* Quick Subject Mastery Tiles */}
                <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider pt-2">
                  Subject Mastery Overview
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(student.subjectProgress).map(([subj, prog]) => (
                    <div key={subj} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                      <span className="text-[11px] font-bold text-slate-500 block truncate">{subj}</span>
                      <span className="text-lg font-black text-[#3C3C3C] mt-1 block">{prog}%</span>
                      <div className="mt-2">
                        <ProgressBar progress={prog} size="sm" color={prog > 80 ? 'green' : 'blue'} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sensory Readiness Card */}
              <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-[#00BFA6] flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#3C3C3C]">Sensory Profile</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Primary Modality:</span>
                    <span className="font-extrabold text-[#3C3C3C]">{student.learningProfile.sensoryPreference}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Pace Style:</span>
                    <span className="font-extrabold text-[#3C3C3C]">{student.learningProfile.pace}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Optimal Focus Span:</span>
                    <span className="font-extrabold text-[#3C3C3C]">{student.learningProfile.attentionSpanMinutes} mins</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Break Frequency:</span>
                    <span className="font-extrabold text-[#3C3C3C]">Every {student.learningProfile.breakIntervalMinutes} mins</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Preferred Reward:</span>
                    <span className="font-extrabold text-[#58CC02]">{student.learningProfile.reinforcerType}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500 font-medium">Reduced Motion:</span>
                    <span className="font-extrabold text-[#1CB0F6]">
                      {student.learningProfile.reducedMotion ? 'Enabled (Calming)' : 'Standard'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LEARNING PROFILE */}
          {activeTab === 'learning_profile' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-extrabold text-[#3C3C3C]">ASD-Adapted Learning Preferences</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Sensory thresholds, micro-session pacing, and stimulus dampening configuration.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-sky-50 border-2 border-sky-100 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#1CB0F6] text-white flex items-center justify-center shadow-xs">
                    <Eye className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-extrabold text-sky-950">Visual Presentation</h4>
                  <p className="text-xs text-sky-800 font-medium">
                    Prefers clean, low-clutter visual cards with high-contrast outlines and minimal decorative elements.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-purple-50 border-2 border-purple-100 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#CE82FF] text-white flex items-center justify-center shadow-xs">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-extrabold text-purple-950">Auditory Sensitivity</h4>
                  <p className="text-xs text-purple-800 font-medium">
                    Sudden loud chimes disabled. Soft harmonic wind chimes play upon activity completion.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-100 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#58CC02] text-white flex items-center justify-center shadow-xs">
                    <Clock className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-extrabold text-emerald-950">Break Timers & Pacing</h4>
                  <p className="text-xs text-emerald-800 font-medium">
                    Visual sand-timer display shows 15-minute intervals, followed by 2 minutes of calming breathing animations.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ASSESSMENT RESULTS */}
          {activeTab === 'assessments' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-xl font-extrabold text-[#3C3C3C]">Diagnostic & Periodic Assessments</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Standardized observational checks and pedagogical mastery levels.
                </p>
              </div>

              {student.assessmentResults.length === 0 ? (
                <EmptyState
                  title="No Assessments Yet"
                  description="This learner has not taken scheduled assessments. Assessments will appear once completed."
                />
              ) : (
                <div className="space-y-4">
                  {student.assessmentResults.map((ar) => (
                    <div key={ar.id} className="p-5 rounded-2xl border-2 border-slate-200 bg-slate-50/60 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                          <h4 className="text-base font-extrabold text-[#3C3C3C]">{ar.title}</h4>
                          <span className="text-xs text-slate-400 font-bold">{ar.subject} • Completed on {ar.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-[#58CC02]">{ar.score}/{ar.totalScore}</span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {ar.trend}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                          <span className="font-extrabold text-emerald-900 block mb-1">Key Strengths:</span>
                          <ul className="list-disc list-inside text-emerald-800 space-y-0.5">
                            {ar.areasOfStrength.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                          <span className="font-extrabold text-amber-900 block mb-1">Areas for Growth:</span>
                          <ul className="list-disc list-inside text-amber-800 space-y-0.5">
                            {ar.areasForGrowth.map((g, idx) => (
                              <li key={idx}>{g}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SUBJECT PERFORMANCE */}
          {activeTab === 'subjects' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
                <h3 className="text-base font-extrabold text-[#3C3C3C]">Subject Competency Radar</h3>
                <p className="text-xs text-slate-500 font-medium">Multi-domain proficiency mapping</p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={subjectRadarData}>
                      <PolarGrid stroke="#E2E8F0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11, fontWeight: 'bold' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} />
                      <Radar name={student.name} dataKey="score" stroke="#58CC02" fill="#58CC02" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
                <h3 className="text-base font-extrabold text-[#3C3C3C]">Subject Progress Bars</h3>
                <p className="text-xs text-slate-500 font-medium">Curriculum completion per subject</p>
                <div className="space-y-4 pt-2">
                  {Object.entries(student.subjectProgress).map(([subj, prog]) => (
                    <div key={subj} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-[#3C3C3C]">
                        <span>{subj}</span>
                        <span>{prog}%</span>
                      </div>
                      <ProgressBar
                        progress={prog}
                        color={subj === 'Mathematics' ? 'blue' : subj === 'English' ? 'green' : subj === 'Life Skills' ? 'purple' : 'yellow'}
                        size="md"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ACTIVITY HISTORY */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Recent Activity Submissions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-slate-100 text-slate-400 font-extrabold uppercase">
                      <th className="pb-3">Activity</th>
                      <th className="pb-3">Subject</th>
                      <th className="pb-3">Score</th>
                      <th className="pb-3">XP Earned</th>
                      <th className="pb-3">Duration</th>
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {student.activityHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 font-medium">
                        <td className="py-3 font-extrabold text-slate-800">{item.activityTitle}</td>
                        <td className="py-3 text-slate-500">{item.subject}</td>
                        <td className="py-3 font-bold text-[#58CC02]">{item.score}%</td>
                        <td className="py-3 font-bold text-amber-600">+{item.xpEarned} XP</td>
                        <td className="py-3 text-slate-500">{item.durationMinutes} mins</td>
                        <td className="py-3 text-slate-400">{item.date}</td>
                        <td className="py-3">
                          <StatusBadge status={item.status} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: PROGRESS & MILESTONES */}
          {activeTab === 'progress' && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-6">
              <h3 className="text-xl font-extrabold text-[#3C3C3C]">Achievement Milestones</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-200 text-center space-y-2">
                  <Flame className="w-8 h-8 text-[#FF9600] mx-auto" />
                  <h4 className="font-black text-sm text-orange-950">14-Day Streak Master</h4>
                  <p className="text-xs text-orange-800 font-medium">Logged in and completed at least 1 micro-lesson daily.</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 text-center space-y-2">
                  <Sparkles className="w-8 h-8 text-[#58CC02] mx-auto" />
                  <h4 className="font-black text-sm text-emerald-950">Visual Addition Wizard</h4>
                  <p className="text-xs text-emerald-800 font-medium">Completed 50 visual number bond questions with 90%+ accuracy.</p>
                </div>
                <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 text-center space-y-2">
                  <Target className="w-8 h-8 text-[#1CB0F6] mx-auto" />
                  <h4 className="font-black text-sm text-sky-950">Morning Routine Hero</h4>
                  <p className="text-xs text-sky-800 font-medium">Sequenced the 4-step morning checklist without prompt assistance.</p>
                </div>
                <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-200 text-center space-y-2">
                  <Award className="w-8 h-8 text-[#CE82FF] mx-auto" />
                  <h4 className="font-black text-sm text-purple-950">Sensory Self-Advocate</h4>
                  <p className="text-xs text-purple-800 font-medium">Independently selected the calm-down break card during session.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: AI RECOMMENDATIONS (WITH CRITICAL EDUCATIONAL DISCLAIMER) */}
          {activeTab === 'ai_recommendations' && (
            <div className="space-y-4">
              {/* Crucial Educational Disclaimer Banner */}
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs font-bold flex items-start gap-3 shadow-xs">
                <ShieldAlert className="w-5 h-5 text-[#FF9600] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-black uppercase tracking-wider text-amber-950">
                    Important: Strictly Educational Recommendations
                  </h4>
                  <p className="leading-relaxed">
                    The AutiLearn algorithmic recommendation engine generates pedagogical adaptations (pacing, visual scaffolding, and activity ordering) based solely on digital engagement metrics. <strong>AI recommendations do NOT constitute medical diagnosis, psychiatric evaluation, clinical treatment, or medical advice.</strong> Educational changes should be reviewed by certified educators or BCBAs.
                  </p>
                </div>
              </div>

              {student.aiRecommendations.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 text-center">
                  <BrainCircuit className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-500">No active AI suggestions for this student at present.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {student.aiRecommendations.map((rec) => (
                    <div
                      key={rec.id}
                      className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <BrainCircuit className="w-5 h-5 text-[#1CB0F6]" />
                          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                            {rec.subject} • {rec.difficulty}
                          </span>
                        </div>
                        <StatusBadge status={rec.status} size="sm" />
                      </div>

                      <h4 className="text-base font-extrabold text-[#3C3C3C]">{rec.recommendation}</h4>
                      
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600 leading-relaxed">
                        <strong className="text-slate-800">Pedagogical Reason:</strong> {rec.reason}
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 font-bold pt-1">
                        <span>Target: {rec.targetSkill}</span>
                        <span>{rec.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: TEACHER SESSIONS */}
          {activeTab === 'sessions' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Scheduled & Past Instructional Sessions</h3>
              <div className="space-y-3">
                {student.teacherSessions.length === 0 ? (
                  <p className="text-xs font-bold text-slate-400 py-6 text-center">No session logs recorded yet.</p>
                ) : (
                  student.teacherSessions.map((ts) => (
                    <div key={ts.id} className="p-4 rounded-2xl border-2 border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={ts.teacherName} src={ts.teacherAvatar} size="md" />
                        <div>
                          <h4 className="text-sm font-extrabold text-[#3C3C3C]">{ts.teacherName}</h4>
                          <span className="text-xs text-slate-500 font-medium">{ts.subject} • {ts.date} ({ts.time})</span>
                          {ts.teacherNotes && (
                            <p className="text-xs text-slate-600 mt-1 italic">&ldquo;{ts.teacherNotes}&rdquo;</p>
                          )}
                        </div>
                      </div>
                      <StatusBadge status={ts.status} size="sm" />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 9: FEEDBACK */}
          {activeTab === 'feedback' && (
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Teacher & Guardian Collaborative Feedback</h3>
              <div className="space-y-3">
                {student.feedback.map((fb) => (
                  <div key={fb.id} className="p-4 rounded-2xl border-2 border-slate-100 bg-slate-50/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-[#3C3C3C]">{fb.author}</span>
                        <span className="text-xs text-slate-400 font-bold ml-2">({fb.role})</span>
                      </div>
                      <div className="flex items-center text-[#FFC800]">
                        {Array.from({ length: fb.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#FFC800]" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed">&ldquo;{fb.comment}&rdquo;</p>
                    <span className="text-[10px] text-slate-400 font-bold block">{fb.date}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
