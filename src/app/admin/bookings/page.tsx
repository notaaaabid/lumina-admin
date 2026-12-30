'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import { formatKolkataRange24 } from '@/lib/datetime/kolkata';
import {
  BOOKING_STATUS_LABELS,
  SUBJECT_LABELS,
  type AdminBookingItem,
  type AdminTeacher,
  type BookingStatus,
} from '@/types';

const PAGE_LIMIT = 20;
const BOOKING_STATUSES: BookingStatus[] = [
  'REQUESTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
];

export default function BookingsPage() {
  const api = useAdminApi();

  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [teachers, setTeachers] = useState<AdminTeacher[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [teacherFilter, setTeacherFilter] = useState<string>('all');
  const [fromDayInput, setFromDayInput] = useState('');
  const [toDayInput, setToDayInput] = useState('');
  const [appliedFromDay, setAppliedFromDay] = useState('');
  const [appliedToDay, setAppliedToDay] = useState('');
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchBookingsPage = useCallback(async () => {
    return api.getBookings({
      page: currentPage,
      limit: PAGE_LIMIT,
      status: statusFilter === 'all' ? undefined : statusFilter,
      teacherId: teacherFilter === 'all' ? undefined : teacherFilter,
      fromDay: appliedFromDay || undefined,
      toDay: appliedToDay || undefined,
    });
  }, [api, currentPage, statusFilter, teacherFilter, appliedFromDay, appliedToDay]);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchBookingsPage();
      setBookings(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load bookings.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchBookingsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getTeachers({ page: 1, limit: 100 });
        if (!cancelled) {
          setTeachers(res.items);
        }
      } catch {
        // Teacher filter list is optional helper data; bookings table surfaces page errors cleanly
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
        const res = await fetchBookingsPage();
        if (cancelled) return;
        setBookings(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load bookings.'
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
  }, [fetchBookingsPage]);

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
    setStatusFilter('all');
    setTeacherFilter('all');
    setFromDayInput('');
    setToDayInput('');
    setAppliedFromDay('');
    setAppliedToDay('');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    statusFilter !== 'all' ||
    teacherFilter !== 'all' ||
    Boolean(appliedFromDay) ||
    Boolean(appliedToDay);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Bookings' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Bookings
              </h1>
              <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
                Read-only tutoring booking log in 24-hour Asia/Kolkata time.
              </p>
            </div>

            <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-ink w-max tabular-nums">
              {total.toLocaleString()} total bookings
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <form onSubmit={handleDateFilterSubmit} className="ref-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label htmlFor="bookings-status-filter" className="block text-[11px] font-normal text-text-muted mb-1">
                Status
              </label>
              <select
                id="bookings-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setIsLoading(true);
                  setStatusFilter(e.target.value as 'all' | BookingStatus);
                  setCurrentPage(1);
                }}
                className="w-full px-3.5 py-2.5 ref-input text-xs"
              >
                <option value="all">All Statuses</option>
                {BOOKING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {BOOKING_STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bookings-teacher-filter" className="block text-[11px] font-normal text-text-muted mb-1">
                Teacher
              </label>
              <select
                id="bookings-teacher-filter"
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
              <label htmlFor="bookings-from-day" className="block text-[11px] font-normal text-text-muted mb-1">
                From day
              </label>
              <input
                id="bookings-from-day"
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
              <label htmlFor="bookings-to-day" className="block text-[11px] font-normal text-text-muted mb-1">
                To day
              </label>
              <input
                id="bookings-to-day"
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

        {/* Bookings Table */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={6} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load bookings"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadBookings()}
          />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            variant={hasActiveFilters ? 'search' : 'default'}
            title="No bookings found"
            description={
              hasActiveFilters
                ? 'No tutoring bookings match the selected filters.'
                : 'No tutoring bookings have been scheduled yet.'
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
                    <th className="py-3.5 px-5 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody className="font-normal">
                  {bookings.map((item) => (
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

                      <td className="py-4 px-5">
                        <StatusBadge status={item.status} size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-surface-subtle border-t border-divider flex items-center justify-between text-xs font-normal text-text-muted">
              <span>
                Showing {bookings.length} of {total} bookings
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
