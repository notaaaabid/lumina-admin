'use client';

import React, { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  FileCheck2,
  ClipboardCheck,
  CheckCircle2,
  ChevronRight,
  Eye
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  SUBJECT_LABELS,
  LEVEL_LABELS,
  type AdminAssignment,
  type AdminStatsResponse,
  type AdminStudentSummary,
  type SubjectCode,
  type TeacherApplication,
} from '@/types';

const SUBJECT_CODES: SubjectCode[] = ['MATH', 'ENGLISH', 'GENERAL_KNOWLEDGE', 'LIFE_SKILLS'];

const SUBJECT_CHART_COLORS: Record<SubjectCode, string> = {
  MATH: 'var(--color-chart-primary)',
  ENGLISH: 'var(--color-chart-accent)',
  GENERAL_KNOWLEDGE: 'var(--color-chart-sage)',
  LIFE_SKILLS: 'var(--color-chart-stone)',
};

const SUBJECT_TILE_STYLES: Record<
  SubjectCode,
  { tile: string; chip: string; dot: string }
> = {
  MATH: {
    tile: 'bg-surface-subtle border border-border-subtle',
    chip: 'bg-surface text-ink border border-border-subtle',
    dot: 'bg-ink',
  },
  ENGLISH: {
    tile: 'bg-accent-soft border border-accent-border',
    chip: 'bg-accent text-ink border border-accent-border',
    dot: 'bg-ink',
  },
  GENERAL_KNOWLEDGE: {
    tile: 'bg-success-light border border-success-border',
    chip: 'bg-surface text-success-text border border-success-border',
    dot: 'bg-success-dot',
  },
  LIFE_SKILLS: {
    tile: 'bg-warning-light border border-warning-border',
    chip: 'bg-surface text-warning-text border border-warning-border',
    dot: 'bg-neutral-dot',
  },
};

const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'var(--color-surface)',
  borderRadius: '16px',
  border: '1px solid var(--color-border-subtle)',
  boxShadow: 'var(--shadow-elevated)',
  color: 'var(--color-ink)',
  fontWeight: 400,
  fontSize: '12px',
  fontFamily: 'var(--font-sans)',
};

const emptySubscribe = () => () => {};

export default function AdminDashboardPage() {
  const api = useAdminApi();
  const isClient = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [recentStudents, setRecentStudents] = useState<AdminStudentSummary[]>([]);
  const [pendingApps, setPendingApps] = useState<TeacherApplication[]>([]);
  const [submittedAssignments, setSubmittedAssignments] = useState<AdminAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    const [statsRes, studentsRes, appsRes, assignmentsRes] = await Promise.all([
      api.getStats(),
      api.getStudents({ page: 1, limit: 5 }),
      api.getTeacherApplications({ page: 1, limit: 3, status: 'PENDING' }),
      api.getAssignments({ page: 1, limit: 3, status: 'SUBMITTED' }),
    ]);
    return { statsRes, studentsRes, appsRes, assignmentsRes };
  }, [api]);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const { statsRes, studentsRes, appsRes, assignmentsRes } = await fetchDashboardData();
      setStats(statsRes);
      setRecentStudents(studentsRes.items);
      setPendingApps(appsRes.items);
      setSubmittedAssignments(assignmentsRes.items);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to load dashboard analytics.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchDashboardData]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { statsRes, studentsRes, appsRes, assignmentsRes } = await fetchDashboardData();
        if (cancelled) return;
        setStats(statsRes);
        setRecentStudents(studentsRes.items);
        setPendingApps(appsRes.items);
        setSubmittedAssignments(assignmentsRes.items);
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : 'Unable to load dashboard analytics.'
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchDashboardData]);

  const subjectChartData = stats
    ? SUBJECT_CODES.map((code) => ({
        subject: SUBJECT_LABELS[code],
        code,
        completions: stats.lessonsCompletedLast7DaysBySubject[code] ?? 0,
      }))
    : [];

  const total7DayCompletions = subjectChartData.reduce((acc, item) => acc + item.completions, 0);

  return (
    <AdminLayout>
      <div className="space-y-5">
        {/* Top Greeting & Action Row (matches reference header) */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[32px] font-medium text-ink tracking-tight leading-tight">
              Good morning, Admin
            </h1>
            <p className="text-text-muted font-normal text-sm mt-0.5">
              Live overview of learners, teachers, applications, and assignment reviews.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Link
              href="/admin/teacher-applications"
              className="ref-btn-secondary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-2"
            >
              <FileCheck2 className="w-4 h-4 text-text-muted" strokeWidth={1.6} />
              <span>Review Applications</span>
            </Link>
            <Link
              href="/admin/assignments"
              className="ref-btn-primary px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              <span>Verify Assignments</span>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-5">
            <LoadingSkeleton type="cards" />
            <LoadingSkeleton type="table" rows={4} />
          </div>
        ) : errorMessage || !stats ? (
          <EmptyState
            variant="error"
            title="Could not load dashboard metrics"
            description={errorMessage || 'An unexpected error occurred while contacting the server.'}
            actionText="Retry"
            onAction={() => void loadDashboard()}
          />
        ) : (
          <>
            {/* 5 KPI Cards from GET /v1/admin/stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <StatCard
                title="Students"
                value={stats.studentsCount.toLocaleString()}
                subtitle="learners"
                icon={Users}
                colorScheme="blue"
              />
              <StatCard
                title="Teachers"
                value={stats.teachersCount.toLocaleString()}
                subtitle="faculty"
                icon={GraduationCap}
                colorScheme="green"
              />
              <StatCard
                title="Pending apps"
                value={stats.pendingApplicationsCount}
                subtitle="to review"
                icon={FileCheck2}
                colorScheme="orange"
              />
              <StatCard
                title="Submitted work"
                value={stats.submittedAssignmentsCount}
                subtitle="in queue"
                icon={ClipboardCheck}
                colorScheme="teal"
              />
              <StatCard
                title="Lessons today"
                value={stats.lessonsCompletedTodayCount.toLocaleString()}
                subtitle="completed"
                icon={CheckCircle2}
                colorScheme="purple"
              />
            </div>

            {/* Minimal Subject Breakdown Card */}
            <div className="ref-card-lg p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-lg font-medium text-ink">Lesson completions</h2>
                <p className="text-xs font-normal text-text-muted">
                  7-day completions across core subjects • {total7DayCompletions.toLocaleString()} total
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {subjectChartData.map((item) => {
                  const share = total7DayCompletions > 0
                    ? Math.round((item.completions / total7DayCompletions) * 100)
                    : 0;
                  const tileStyle = SUBJECT_TILE_STYLES[item.code];

                  return (
                    <div
                      key={item.code}
                      className={`${tileStyle.tile} rounded-[16px] p-4 flex flex-col justify-between gap-4`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${tileStyle.chip}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${tileStyle.dot}`} />
                          <span>{item.subject}</span>
                        </span>
                        <span className="text-xs font-normal text-text-muted tabular-nums">
                          {share}%
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-semibold text-ink tabular-nums leading-none">
                          {item.completions.toLocaleString()}
                        </span>
                        <span className="text-xs font-normal text-text-muted">lessons</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Students & Subject Distribution Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Recent Students (moved up to fill comparison chart space) */}
              <div className="lg:col-span-2 ref-card p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-medium text-ink">Students</h3>
                    <p className="text-xs font-normal text-text-muted">Recent learner accounts from Lumina</p>
                  </div>
                  <Link
                    href="/admin/students"
                    className="ref-btn-secondary px-3.5 py-1.5 text-xs flex items-center gap-1"
                  >
                    <span>All students ({stats.studentsCount})</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recentStudents.length === 0 ? (
                  <p className="text-xs font-normal text-text-muted py-6 text-center">
                    No student accounts found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-divider text-text-muted font-normal">
                          <th className="pb-3 font-normal">Student</th>
                          <th className="pb-3 font-normal">Level</th>
                          <th className="pb-3 font-normal">XP</th>
                          <th className="pb-3 font-normal">Lessons</th>
                          <th className="pb-3 font-normal">Status</th>
                          <th className="pb-3 font-normal text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-divider font-normal">
                        {recentStudents.map((student) => (
                          <tr key={student.id} className="hover:bg-app-bg transition-colors">
                            <td className="py-3.5 pr-3">
                              <div className="flex items-center gap-3">
                                <UserAvatar name={student.name || student.email} size="sm" />
                                <div>
                                  <span className="font-medium text-sm text-ink block">
                                    {student.name || 'Unnamed Learner'}
                                  </span>
                                  <span className="text-[11px] text-text-muted font-normal">
                                    {student.email}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5">
                              <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border-subtle text-ink font-normal text-[11px]">
                                {LEVEL_LABELS[student.learningLevel]}
                              </span>
                            </td>
                            <td className="py-3.5 font-medium text-ink tabular-nums">
                              {student.totalXp.toLocaleString()} XP
                            </td>
                            <td className="py-3.5 font-medium text-ink tabular-nums">
                              {student.lessonsCompleted}
                            </td>
                            <td className="py-3.5">
                              <StatusBadge status={student.status} size="sm" />
                            </td>
                            <td className="py-3.5 text-right">
                              <Link
                                href={`/admin/students/${student.id}`}
                                className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                                <span>View</span>
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="ref-card p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="text-base font-medium text-ink">Subject distribution</h3>
                  <p className="text-xs font-normal text-text-muted">Share of 7-day completions</p>
                </div>

                <div className="h-64 w-full flex items-center justify-center">
                  {total7DayCompletions === 0 ? (
                    <p className="text-xs font-normal text-text-muted text-center">
                      No lesson completions recorded in the last 7 days yet.
                    </p>
                  ) : isClient ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={subjectChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="completions"
                          nameKey="subject"
                        >
                          {subjectChartData.map((entry) => (
                            <Cell key={entry.code} fill={SUBJECT_CHART_COLORS[entry.code]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 400 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full bg-surface-subtle rounded-2xl" />
                  )}
                </div>
              </div>
            </div>

            {/* Action Queues Row: Assignments to Review & Pending Applications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Assignments to Verify */}
              <div className="ref-card p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-medium text-ink">Assignments to review</h3>
                      <p className="text-xs font-normal text-text-muted">Submitted student work</p>
                    </div>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-accent text-ink tabular-nums shrink-0">
                      {stats.submittedAssignmentsCount} waiting
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {submittedAssignments.length === 0 ? (
                      <div className="text-center py-4 text-xs text-text-muted font-normal">
                        Verification queue is clear.
                      </div>
                    ) : (
                      submittedAssignments.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-[16px] border border-divider bg-surface-subtle/60 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-ink truncate">{item.title}</p>
                            <p className="text-[11px] font-normal text-text-muted truncate mt-0.5">
                              {item.student?.name || item.student?.email || item.studentId} • {SUBJECT_LABELS[item.subject]}
                            </p>
                          </div>
                          <Link
                            href="/admin/assignments"
                            className="ref-btn-secondary px-3 py-1 text-xs shrink-0"
                          >
                            Review
                          </Link>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Pending Teacher Applications */}
                <div className="ref-card p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-medium text-ink">Pending applications</h3>
                      <p className="text-xs font-normal text-text-muted">Requests from student app</p>
                    </div>
                    <Link
                      href="/admin/teacher-applications"
                      className="text-xs font-medium text-ink hover:underline flex items-center gap-0.5"
                    >
                      <span>{stats.pendingApplicationsCount}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="space-y-2.5">
                    {pendingApps.length === 0 ? (
                      <div className="text-center py-4 text-xs text-text-muted font-normal">
                        No pending teacher applications.
                      </div>
                    ) : (
                      pendingApps.map((app) => (
                        <Link
                          key={app.id}
                          href="/admin/teacher-applications"
                          className="p-3 rounded-[16px] border border-danger-border bg-danger-light/50 hover:bg-danger-light transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-ink truncate">{app.fullName}</p>
                            <p className="text-[11px] font-normal text-text-muted truncate">{app.email}</p>
                          </div>
                          <span className="text-[11px] font-medium text-danger-text shrink-0">{app.createdDay}</span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
