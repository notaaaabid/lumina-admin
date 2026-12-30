'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, CheckCircle2 } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import { formatKolkataRange24 } from '@/lib/datetime/kolkata';
import {
  SUBJECT_LABELS,
  type AdminSessionItem,
  type AdminTeacher,
} from '@/types';

const PAGE_LIMIT = 20;

export default function SessionsPage() {
  const api = useAdminApi();

  const [sessions, setSessions] = useState<AdminSessionItem[]>([]);
  const [teachers, setTeachers] = useState<AdminTeacher[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [teacherFilter, setTeacherFilter] = useState<string>('all');
  const [fromDayInput, setFromDayInput] = useState('');
  const [toDayInput, setToDayInput] = useState('');
  const [appliedFromDay, setAppliedFromDay] = useState('');
  const [appliedToDay, setAppliedToDay] = useState('');
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchSessionsPage = useCallback(async () => {
    return api.getSessions({
      page: currentPage,
      limit: PAGE_LIMIT,
      teacherId: teacherFilter === 'all' ? undefined : teacherFilter,
      fromDay: appliedFromDay || undefined,
      toDay: appliedToDay || undefined,
    });
  }, [api, currentPage, teacherFilter, appliedFromDay, appliedToDay]);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchSessionsPage();
      setSessions(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load sessions.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchSessionsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getTeachers({ page: 1, limit: 100 });
        if (!cancelled) {
          setTeachers(res.items);
        }
      } catch {
        // Teacher filter list is optional helper data
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchSessionsPage();
        if (cancelled) return;
        setSessions(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load sessions.'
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
  }, [fetchSessionsPage]);

  const handleDateFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromDayInput && toDayInput && fromDayInput > toDayInput) {
      setDateRangeError('Start date must be on or before end date.');
      return;
    }
    setDateRangeError(null);
    setIsLoading(true);
    setCurrentPage(1);
    setAppliedFromDay(fromDayInput);
    setAppliedToDay(toDayInput);
  };

  const handleResetFilters = () => {
    setDateRangeError(null);
    setIsLoading(true);
    setTeacherFilter('all');
    setFromDayInput('');
    setToDayInput('');
    setAppliedFromDay('');
    setAppliedToDay('');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    teacherFilter !== 'all' ||
    Boolean(appliedFromDay) ||
    Boolean(appliedToDay);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Sessions' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Sessions
              </h1>
              <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
                Read-only oversight of past non-cancelled tutoring sessions, feedback status, and engagement scores.
              </p>
            </div>

            <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-ink w-max tabular-nums">
              {total.toLocaleString()} past sessions
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <form onSubmit={handleDateFilterSubmit} className="ref-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="sessions-teacher-filter" className="block text-[11px] font-normal text-text-muted mb-1">
                Teacher
              </label>
              <select
                id="sessions-teacher-filter"
                value={teacherFilter}
                onChange={(e) => {
                  setIsLoading(true);
                  setTeacherFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3.5 py-2.5 ref-input text-xs"
              >
                <option value="all">All Teachers</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name || teacher.email}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sessions-from-day" className="block text-[11px] font-normal text-text-muted mb-1">
                From day
              </label>
              <input
                id="sessions-from-day"
                type="date"
                value={fromDayInput}
                onChange={(e) => {
                  setFromDayInput(e.target.value);
                  if (dateRangeError) setDateRangeError(null);
                }}
                className="w-full px-3.5 py-2.5 ref-input text-xs"
              />
            </div>

            <div>
              <label htmlFor="sessions-to-day" className="block text-[11px] font-normal text-text-muted mb-1">
                To day
              </label>
              <input
                id="sessions-to-day"
                type="date"
                value={toDayInput}
                onChange={(e) => {
                  setToDayInput(e.target.value);
                  if (dateRangeError) setDateRangeError(null);
                }}
                className="w-full px-3.5 py-2.5 ref-input text-xs"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 ref-btn-primary px-4 py-2.5 text-xs"
              >
                Apply
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="ref-btn-secondary px-4 py-2.5 text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {dateRangeError && (
            <p role="alert" className="text-xs text-danger-text font-normal">
              {dateRangeError}
            </p>
          )}
        </form>

        {/* Sessions Table */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={6} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load sessions"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadSessions()}
          />
        ) : sessions.length === 0 ? (
          <EmptyState
            icon={Clock}
            variant={hasActiveFilters ? 'search' : 'default'}
            title="No past sessions found"
            description={
              hasActiveFilters
                ? 'No past non-cancelled sessions match the selected filters.'
                : 'No completed or past tutoring sessions have occurred yet.'
            }
            actionText={hasActiveFilters ? 'Reset Filters' : undefined}
            onAction={hasActiveFilters ? handleResetFilters : undefined}
          />
        ) : (
          <div className="ref-table-wrap">
            <div className="overflow-x-auto max-h-[620px]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="ref-thead-row ref-thead-sticky font-normal">
                    <th className="py-3.5 px-5 font-normal">Teacher</th>
                    <th className="py-3.5 px-3 font-normal">Student</th>
                    <th className="py-3.5 px-3 font-normal">Day</th>
                    <th className="py-3.5 px-3 font-normal">Time (Asia/Kolkata)</th>
                    <th className="py-3.5 px-3 font-normal">Subject</th>
                    <th className="py-3.5 px-3 font-normal">Status</th>
                    <th className="py-3.5 px-3 font-normal">Feedback</th>
                    <th className="py-3.5 px-5 font-normal">Engagement Score</th>
                  </tr>
                </thead>
                <tbody className="font-normal">
                  {sessions.map((item) => (
                    <tr key={item.id} className="ref-tr">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={item.teacher.name || item.teacher.email}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <span className="font-medium text-sm text-ink block truncate">
                              {item.teacher.name || 'Unnamed Teacher'}
                            </span>
                            <span className="text-[11px] text-text-muted block truncate">
                              {item.teacher.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={item.student.name || item.student.email}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <span className="font-medium text-sm text-ink block truncate">
                              {item.student.name || 'Unnamed Learner'}
                            </span>
                            <span className="text-[11px] text-text-muted block truncate">
                              {item.student.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3 font-medium text-ink tabular-nums whitespace-nowrap">
                        {item.day}
                      </td>

                      <td className="py-4 px-3 text-ink tabular-nums whitespace-nowrap">
                        {formatKolkataRange24(
                          item.scheduledStart,
                          item.scheduledEnd,
                          item.startTime,
                          item.endTime
                        )}
                      </td>

                      <td className="py-4 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border-subtle text-ink font-medium text-[11px]">
                          {SUBJECT_LABELS[item.subject] || item.subject}
                        </span>
                      </td>

                      <td className="py-4 px-3">
                        <StatusBadge status={item.status} size="sm" />
                      </td>

                      <td className="py-4 px-3">
                        {item.feedbackSubmitted ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-success-light text-success-text border border-success-border">
                            <CheckCircle2 className="w-3 h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span>Submitted</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-neutral-light text-neutral-text border border-neutral-border">
                            <Clock className="w-3 h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            <span>Not submitted</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-5 font-medium text-ink tabular-nums">
                        {item.feedbackSubmitted && item.engagementScore !== null
                          ? `${item.engagementScore} / 5`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-surface-subtle border-t border-divider flex items-center justify-between text-xs font-normal text-text-muted">
              <span>
                Showing {sessions.length} of {total} sessions
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    setCurrentPage((p) => Math.max(1, p - 1));
                  }}
                  disabled={currentPage <= 1}
                  aria-label="Previous page"
                  className="ref-btn-secondary p-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-ink font-medium px-2 tabular-nums">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    setCurrentPage((p) => Math.min(totalPages, p + 1));
                  }}
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                  className="ref-btn-secondary p-2"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
