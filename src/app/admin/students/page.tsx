'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Eye,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  LEVEL_LABELS,
  type AdminStudentSummary,
  type LearningLevel,
} from '@/types';

const PAGE_LIMIT = 15;

export default function StudentsPage() {
  const api = useAdminApi();

  const [students, setStudents] = useState<AdminStudentSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | LearningLevel>('all');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchStudentsPage = useCallback(async () => {
    return api.getStudents({
      page: currentPage,
      limit: PAGE_LIMIT,
      search: appliedSearch || undefined,
      level: levelFilter === 'all' ? undefined : levelFilter,
    });
  }, [api, currentPage, appliedSearch, levelFilter]);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchStudentsPage();
      setStudents(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load students.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchStudentsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchStudentsPage();
        if (cancelled) return;
        setStudents(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load students.'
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
  }, [fetchStudentsPage]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setCurrentPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setSearchInput('');
    setAppliedSearch('');
    setLevelFilter('all');
    setCurrentPage(1);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Students' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Student Directory
              </h1>
              <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
                Enrolled learners, learning levels, XP totals, and lesson completions.
              </p>
            </div>
            <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-ink w-max tabular-nums">
              {total.toLocaleString()} total students
            </span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <form onSubmit={handleSearchSubmit} className="ref-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="lg:col-span-2 relative">
              <label htmlFor="students-search" className="sr-only">
                Search by student name or email
              </label>
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                <Search className="w-4 h-4" strokeWidth={1.6} />
              </div>
              <input
                id="students-search"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by student name or email..."
                className="w-full pl-10 pr-4 py-2.5 ref-input text-xs"
              />
            </div>

            <div>
              <label htmlFor="students-level-filter" className="sr-only">
                Filter by learning level
              </label>
              <select
                id="students-level-filter"
                value={levelFilter}
                onChange={(e) => {
                  setIsLoading(true);
                  setLevelFilter(e.target.value as 'all' | LearningLevel);
                  setCurrentPage(1);
                }}
                className="w-full px-3.5 py-2.5 ref-input text-xs"
              >
                <option value="all">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 ref-btn-primary px-4 py-2.5 text-xs"
              >
                Search
              </button>
              {(appliedSearch || levelFilter !== 'all') && (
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
        </form>

        {/* Students Table */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={6} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load students"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadStudents()}
          />
        ) : students.length === 0 ? (
          <EmptyState
            variant="search"
            title="No students found"
            description="No student accounts match your current search or level filter."
            actionText="Reset Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="ref-table-wrap">
            <div className="overflow-x-auto max-h-[620px]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="ref-thead-row ref-thead-sticky font-normal">
                    <th className="py-3.5 px-5 font-normal">Student</th>
                    <th className="py-3.5 px-3 font-normal">Email</th>
                    <th className="py-3.5 px-3 font-normal">Level</th>
                    <th className="py-3.5 px-3 font-normal">XP</th>
                    <th className="py-3.5 px-3 font-normal">Lessons Completed</th>
                    <th className="py-3.5 px-3 font-normal">Last Active</th>
                    <th className="py-3.5 px-3 font-normal">Status</th>
                    <th className="py-3.5 px-5 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-normal">
                  {students.map((student) => (
                    <tr key={student.id} className="ref-tr">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={student.name || student.email} size="md" />
                          <Link
                            href={`/admin/students/${student.id}`}
                            className="font-medium text-sm text-ink hover:underline"
                          >
                            {student.name || 'Unnamed Learner'}
                          </Link>
                        </div>
                      </td>

                      <td className="py-4 px-3 text-text-muted">
                        {student.email}
                      </td>

                      <td className="py-4 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle border border-border-subtle text-ink font-medium text-[11px]">
                          {LEVEL_LABELS[student.learningLevel]}
                        </span>
                      </td>

                      <td className="py-4 px-3 font-medium text-ink tabular-nums">
                        {student.totalXp.toLocaleString()} XP
                      </td>

                      <td className="py-4 px-3 font-medium text-ink tabular-nums">
                        {student.lessonsCompleted}
                      </td>

                      <td className="py-4 px-3 text-text-muted text-[11px]">
                        {student.lastActive
                          ? `${student.lastActive.day} • ${student.lastActive.time}`
                          : 'No activity yet'}
                      </td>

                      <td className="py-4 px-3">
                        <StatusBadge status={student.status} size="sm" />
                      </td>

                      <td className="py-4 px-5 text-right">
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

            {/* Server Pagination Controls */}
            <div className="p-4 bg-surface-subtle border-t border-divider flex items-center justify-between text-xs font-normal text-text-muted">
              <span>
                Showing {students.length} of {total} students
              </span>

              <div className="flex items-center gap-2">
                <button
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
