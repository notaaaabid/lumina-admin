'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Sparkles,
  BookOpen,
  Clock,
  Heart,
  Target,
  Activity
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  LEVEL_LABELS,
  SUBJECT_LABELS,
  type AdminStudentDetailResponse,
  type LearningLevel,
  type SubjectCode,
} from '@/types';

function formatObjectEntries(value: unknown): Array<[string, string]> {
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== null && v !== undefined)
    .map(([k, v]) => [
      k,
      typeof v === 'object' ? JSON.stringify(v) : String(v),
    ]);
}

function formatSubjectName(raw: unknown): string {
  if (typeof raw === 'string' && raw in SUBJECT_LABELS) {
    return SUBJECT_LABELS[raw as SubjectCode];
  }
  return typeof raw === 'string' ? raw : 'Subject';
}

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();
  const api = useAdminApi();

  const studentId = params?.id as string;
  const [detail, setDetail] = useState<AdminStudentDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadStudent = useCallback(async () => {
    if (!studentId) return;
    setIsLoading(true);
    setNotFound(false);
    setErrorMessage(null);
    try {
      const data = await api.getStudentById(studentId);
      setDetail(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Could not load student profile.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [api, studentId]);

  useEffect(() => {
    if (!studentId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await api.getStudentById(studentId);
        if (cancelled) return;
        setDetail(data);
        setNotFound(false);
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setErrorMessage(
            err instanceof ApiError ? err.message : 'Could not load student profile.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, studentId]);

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingSkeleton type="profile" />
      </AdminLayout>
    );
  }

  if (notFound) {
    return (
      <AdminLayout>
        <EmptyState
          title="Student Not Found"
          description="No student record exists for the requested identifier."
          actionText="Back to Students"
          onAction={() => router.push('/admin/students')}
        />
      </AdminLayout>
    );
  }

  if (errorMessage || !detail) {
    return (
      <AdminLayout>
        <EmptyState
          variant="error"
          title="Could not load student profile"
          description={errorMessage || 'An unexpected error occurred.'}
          actionText="Retry"
          onAction={() => void loadStudent()}
        />
      </AdminLayout>
    );
  }

  const { student, profile, progressBySubject, recentXpTransactions, recentSessions, recentAttemptsSummary } = detail;
  const studentName = (typeof student.name === 'string' && student.name) || student.email;
  const learningLevel = profile?.learningLevel;
  const totalXp = typeof student.totalXp === 'number' ? student.totalXp : 0;
  const attemptsEntries = formatObjectEntries(recentAttemptsSummary);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Students', href: '/admin/students' },
            { label: studentName },
          ]}
        />

        {/* Hero Card */}
        <div className="ref-card-lg p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-5">
              <UserAvatar name={studentName} size="xl" />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                    {studentName}
                  </h1>
                  {typeof student.status === 'string' && (
                    <StatusBadge status={student.status} size="sm" />
                  )}
                  {learningLevel && (
                    <span className="text-xs font-medium px-3 py-0.5 rounded-full bg-surface-subtle text-ink border border-border-subtle">
                      {LEVEL_LABELS[learningLevel as LearningLevel] || learningLevel}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-text-muted font-normal">
                  {student.email} • ID: <span className="font-mono">{student.id}</span>
                </p>
                {profile?.timezone && (
                  <p className="text-xs text-text-muted font-normal">
                    Timezone: {profile.timezone} • Daily Goal: {profile.dailyGoalMinutes ?? '—'} mins
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="bg-accent border border-accent-border px-4 py-3 rounded-[20px] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-ink text-text-inverse flex items-center justify-center">
                  <Sparkles className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-xl font-medium text-ink leading-none tabular-nums">
                    {totalXp.toLocaleString()} XP
                  </div>
                  <div className="text-[11px] font-normal text-ink/80 mt-1">Total XP</div>
                </div>
              </div>

              <div className="bg-surface-subtle border border-border-subtle px-4 py-3 rounded-[20px] flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-surface border border-border-subtle text-ink flex items-center justify-center">
                  <Activity className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-xl font-medium text-ink leading-none tabular-nums">
                    {recentXpTransactions.length}
                  </div>
                  <div className="text-[11px] font-normal text-text-muted mt-1">Recent XP events</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile & Per-Subject Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 ref-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-subtle border border-border-subtle text-ink flex items-center justify-center">
                <BookOpen className="w-4 h-4" strokeWidth={1.6} />
              </div>
              <div>
                <h2 className="text-base font-medium text-ink">Per-Subject Progress</h2>
                <p className="text-xs font-normal text-text-muted">Completed lessons &amp; status by subject</p>
              </div>
            </div>

            {progressBySubject.length === 0 ? (
              <p className="text-xs font-normal text-text-muted py-6 text-center">
                No subject progress recorded yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {progressBySubject.map((entry, idx) => {
                  if (typeof entry === 'string') {
                    return (
                      <div key={idx} className="ref-card-inner p-4 text-xs font-normal text-ink">
                        {entry}
                      </div>
                    );
                  }
                  const obj = entry as Record<string, unknown>;
                  const subjectLabel = formatSubjectName(obj.subject);
                  const completed = typeof obj.completedCount === 'number'
                    ? obj.completedCount
                    : typeof obj.completed === 'number'
                    ? obj.completed
                    : null;
                  const total = typeof obj.totalCount === 'number'
                    ? obj.totalCount
                    : typeof obj.total === 'number'
                    ? obj.total
                    : null;
                  const percent = typeof obj.percentage === 'number'
                    ? obj.percentage
                    : completed !== null && total && total > 0
                    ? Math.round((completed / total) * 100)
                    : null;

                  return (
                    <div key={idx} className="ref-card-inner p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink">{subjectLabel}</span>
                        {completed !== null && (
                          <span className="text-xs font-medium text-success-text tabular-nums">
                            {completed}{total ? ` / ${total}` : ''} completed
                          </span>
                        )}
                      </div>
                      {percent !== null && (
                        <ProgressBar progress={percent} size="sm" showLabel color="green" />
                      )}
                      {completed === null && (
                        <div className="text-xs text-text-muted space-y-1">
                          {formatObjectEntries(obj).map(([k, v]) => (
                            <div key={k} className="flex justify-between gap-2">
                              <span className="capitalize">{k}:</span>
                              <span className="font-medium text-ink">{v}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {profile?.goals && profile.goals.length > 0 && (
              <div className="pt-2 space-y-2">
                <h4 className="text-xs font-normal text-text-muted flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" /> Learning Goals
                </h4>
                <div className="flex flex-wrap gap-2">
                  {profile.goals.map((goal, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-success-light text-success-text border border-success-border"
                    >
                      {goal}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Learning & Accessibility Profile */}
          <div className="ref-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-surface-subtle border border-border-subtle text-ink flex items-center justify-center">
                <Heart className="w-4 h-4" strokeWidth={1.6} />
              </div>
              <h2 className="text-base font-medium text-ink">Profile &amp; Sensory Settings</h2>
            </div>

            {!profile ? (
              <p className="text-xs font-normal text-text-muted py-6 text-center">
                No student learning profile created yet.
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">Onboarding Assessment</span>
                  <span className="font-medium text-ink">
                    {profile.onboardingAssessmentCompleted ? 'Completed' : 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">Reduced Motion</span>
                  <span className="font-medium text-ink">{profile.reducedMotion ? 'Enabled' : 'Off'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">High Contrast</span>
                  <span className="font-medium text-ink">{profile.highContrast ? 'Enabled' : 'Off'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">Dyslexia Font</span>
                  <span className="font-medium text-ink">{profile.dyslexiaFont ? 'Enabled' : 'Off'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">Captions</span>
                  <span className="font-medium text-ink">{profile.captionsEnabled ? 'Enabled' : 'Off'}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-divider">
                  <span className="text-text-muted font-normal">Sound Effects</span>
                  <span className="font-medium text-ink">{profile.soundEffects ? 'Enabled' : 'Off'}</span>
                </div>
                {typeof profile.fontScale === 'number' && (
                  <div className="flex justify-between py-2">
                    <span className="text-text-muted font-normal">Font Scale</span>
                    <span className="font-medium text-ink tabular-nums">{profile.fontScale}x</span>
                  </div>
                )}
              </div>
            )}

            {attemptsEntries.length > 0 && (
              <div className="pt-3 border-t border-divider space-y-2 text-xs">
                <h4 className="font-medium text-text-muted">Attempts Summary</h4>
                {attemptsEntries.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2">
                    <span className="text-text-muted capitalize font-normal">{k}</span>
                    <span className="font-medium text-ink">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* XP History & Recent Learning Sessions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="ref-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-medium text-ink">XP History</h3>
              <span className="text-xs font-normal text-text-muted tabular-nums">
                {recentXpTransactions.length} transactions
              </span>
            </div>

            {recentXpTransactions.length === 0 ? (
              <p className="text-xs font-normal text-text-muted py-6 text-center">
                No XP transactions recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-divider text-text-muted font-normal">
                      <th className="pb-2.5 font-normal">Reason</th>
                      <th className="pb-2.5 font-normal">Description</th>
                      <th className="pb-2.5 font-normal">Amount</th>
                      <th className="pb-2.5 font-normal text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider font-normal">
                    {recentXpTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-app-bg transition-colors">
                        <td className="py-3 font-medium text-ink">{tx.reason}</td>
                        <td className="py-3 text-text-muted">{tx.description || '—'}</td>
                        <td className="py-3 font-medium text-success-text tabular-nums">+{tx.amount} XP</td>
                        <td className="py-3 text-right text-text-muted">
                          {tx.day} • {tx.createdAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="ref-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-text-muted" strokeWidth={1.6} />
                <h3 className="text-base font-medium text-ink">Recent Sessions</h3>
              </div>
              <span className="text-xs font-normal text-text-muted tabular-nums">
                {recentSessions.length} sessions
              </span>
            </div>

            {recentSessions.length === 0 ? (
              <p className="text-xs font-normal text-text-muted py-6 text-center">
                No recent learning sessions recorded.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {recentSessions.map((sess, idx) => {
                  if (typeof sess === 'string') {
                    return (
                      <div key={idx} className="ref-card-inner p-3.5 text-xs font-normal text-ink">
                        {sess}
                      </div>
                    );
                  }
                  const s = sess as Record<string, unknown>;
                  const title =
                    (typeof s.lessonTitle === 'string' && s.lessonTitle) ||
                    (typeof s.subject === 'string' && formatSubjectName(s.subject)) ||
                    'Learning Session';
                  const day = typeof s.day === 'string' ? s.day : '';
                  const startedAt = typeof s.startedAt === 'string' ? s.startedAt : '';
                  const activeSeconds = typeof s.activeSeconds === 'number' ? s.activeSeconds : null;

                  return (
                    <div key={String(s.id || idx)} className="ref-card-inner p-3.5 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-medium text-ink">{title}</p>
                        <p className="text-text-muted font-normal mt-0.5">
                          {[day, startedAt].filter(Boolean).join(' • ') || 'Recorded session'}
                        </p>
                      </div>
                      {activeSeconds !== null && (
                        <span className="px-2.5 py-1 rounded-full bg-surface border border-border-subtle text-ink font-medium shrink-0 tabular-nums">
                          {Math.max(1, Math.round(activeSeconds / 60))} min
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
