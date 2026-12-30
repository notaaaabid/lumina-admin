'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  Eye,
  ShieldOff,
  Plus,
  Copy,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  UserMinus,
  UserCheck,
  AlertTriangle,
  Info
} from 'lucide-react';
import { AdminLayout, useAdminCounts } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/context/ToastContext';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  SUBJECT_LABELS,
  type AdminTeacher,
  type ProvisionTeacherResponse,
  type RevokeTeacherPreviewResponse,
  type SubjectCode,
  type TeacherStatus,
} from '@/types';

const ALL_SUBJECTS: SubjectCode[] = ['MATH', 'ENGLISH', 'GENERAL_KNOWLEDGE', 'LIFE_SKILLS'];
const PAGE_LIMIT = 15;
const MIN_REASON_LENGTH = 10;
const MAX_REASON_LENGTH = 500;

type StatusTabValue = 'all' | TeacherStatus;

const STATUS_TABS: Array<{ value: StatusTabValue; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'DISABLED', label: 'Revoked' },
];

function formatAuditDate(isoOrDate?: string | null): string {
  if (!isoOrDate) return '—';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function emailsMatch(typed: string, target: string): boolean {
  const cleanTyped = typed.trim().toLowerCase();
  const cleanTarget = target.trim().toLowerCase();
  return cleanTarget.length > 0 && cleanTyped === cleanTarget;
}

export default function TeachersPage() {
  const api = useAdminApi();
  const { showToast } = useToast();
  const { refreshCounts } = useAdminCounts();

  const [teachers, setTeachers] = useState<AdminTeacher[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusTabValue>('all');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Add teacher modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectCode[]>(['MATH']);
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [provisionResult, setProvisionResult] = useState<ProvisionTeacherResponse | null>(null);

  // Dedicated 3-step Revoke modal state
  const [teacherToRevoke, setTeacherToRevoke] = useState<AdminTeacher | null>(null);
  const [revokePreview, setRevokePreview] = useState<RevokeTeacherPreviewResponse | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewRetrySeed, setPreviewRetrySeed] = useState(0);
  const [revokeReason, setRevokeReason] = useState('');
  const [revokeConfirmEmail, setRevokeConfirmEmail] = useState('');
  const [revokeSubmitError, setRevokeSubmitError] = useState<string | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // Dedicated Restore modal state
  const [teacherToRestore, setTeacherToRestore] = useState<AdminTeacher | null>(null);
  const [restoreReason, setRestoreReason] = useState('');
  const [restoreConfirmEmail, setRestoreConfirmEmail] = useState('');
  const [restoreSubmitError, setRestoreSubmitError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Lighter Deactivate / Activate modal state
  const [statusAction, setStatusAction] = useState<{
    mode: 'deactivate' | 'activate';
    teacher: AdminTeacher;
  } | null>(null);
  const [deactivateUpcomingBookings, setDeactivateUpcomingBookings] = useState<number | null>(null);
  const [deactivateUnderstood, setDeactivateUnderstood] = useState(false);
  const [statusActionError, setStatusActionError] = useState<string | null>(null);
  const [isStatusActionSubmitting, setIsStatusActionSubmitting] = useState(false);

  const fetchTeachersPage = useCallback(async () => {
    return api.getTeachers({
      page: currentPage,
      limit: PAGE_LIMIT,
      search: appliedSearch || undefined,
      status: statusFilter === 'all' ? undefined : statusFilter,
    });
  }, [api, currentPage, appliedSearch, statusFilter]);

  const loadTeachers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchTeachersPage();
      setTeachers(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load teachers.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchTeachersPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchTeachersPage();
        if (cancelled) return;
        setTeachers(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load teachers.'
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
  }, [fetchTeachersPage]);

  // Step 1 on Revoke modal open: load revoke-preview impact automatically
  useEffect(() => {
    if (!teacherToRevoke) return;
    let cancelled = false;

    (async () => {
      setIsPreviewLoading(true);
      setPreviewError(null);
      setRevokePreview(null);
      try {
        const data = await api.getTeacherRevokePreview(teacherToRevoke.id);
        if (!cancelled) {
          setRevokePreview(data);
        }
      } catch (err) {
        if (!cancelled) {
          setPreviewError(
            err instanceof ApiError
              ? err.message
              : 'Unable to load revocation impact preview.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsPreviewLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [api, teacherToRevoke, previewRetrySeed]);

  const closeAddModal = useCallback(() => {
    if (isProvisioning) return;
    setIsAddModalOpen(false);
  }, [isProvisioning]);

  const closeRevokeModal = useCallback(() => {
    if (isRevoking) return;
    setTeacherToRevoke(null);
    setRevokePreview(null);
    setPreviewError(null);
    setRevokeReason('');
    setRevokeConfirmEmail('');
    setRevokeSubmitError(null);
    setIsPreviewLoading(false);
  }, [isRevoking]);

  const closeRestoreModal = useCallback(() => {
    if (isRestoring) return;
    setTeacherToRestore(null);
    setRestoreReason('');
    setRestoreConfirmEmail('');
    setRestoreSubmitError(null);
  }, [isRestoring]);

  const closeStatusActionModal = useCallback(() => {
    if (isStatusActionSubmitting) return;
    setStatusAction(null);
    setDeactivateUpcomingBookings(null);
    setDeactivateUnderstood(false);
    setStatusActionError(null);
  }, [isStatusActionSubmitting]);

  // Escape key closes whichever modal is open without making changes
  useEffect(() => {
    const anyModalOpen =
      isAddModalOpen ||
      Boolean(teacherToRevoke) ||
      Boolean(teacherToRestore) ||
      Boolean(statusAction);
    if (!anyModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (teacherToRevoke) {
        closeRevokeModal();
      } else if (teacherToRestore) {
        closeRestoreModal();
      } else if (statusAction) {
        closeStatusActionModal();
      } else if (isAddModalOpen) {
        closeAddModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isAddModalOpen,
    teacherToRevoke,
    teacherToRestore,
    statusAction,
    closeAddModal,
    closeRevokeModal,
    closeRestoreModal,
    closeStatusActionModal,
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setCurrentPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleTabChange = (nextTab: StatusTabValue) => {
    if (nextTab === statusFilter) return;
    setIsLoading(true);
    setStatusFilter(nextTab);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setSearchInput('');
    setAppliedSearch('');
    setStatusFilter('all');
    setCurrentPage(1);
  };

  const toggleSubjectSelection = (subject: SubjectCode) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((item) => item !== subject)
        : [...prev, subject]
    );
  };

  const handleOpenAddModal = () => {
    setNewEmail('');
    setNewName('');
    setSelectedSubjects(['MATH']);
    setProvisionResult(null);
    setIsAddModalOpen(true);
  };

  const handleProvisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProvisioning) return;
    if (selectedSubjects.length === 0) {
      showToast({
        type: 'warning',
        title: 'Select at least one subject',
        message: 'Choose one or more subjects for the teacher.',
      });
      return;
    }

    setIsProvisioning(true);
    try {
      const res = await api.provisionTeacher({
        email: newEmail.trim(),
        name: newName.trim(),
        subjects: selectedSubjects,
      });
      setProvisionResult(res);
      showToast({
        type: 'success',
        title: 'Teacher Account Provisioned',
        message: `${res.teacher.name || res.teacher.email} now has TEACHER access.`,
      });
      await Promise.all([loadTeachers(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to provision teacher',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleCopyInstructions = async () => {
    if (!provisionResult?.instructions) return;
    try {
      await navigator.clipboard.writeText(provisionResult.instructions);
      showToast({
        type: 'success',
        title: 'Instructions Copied',
        message: 'Sign-in instructions copied to clipboard.',
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Copy failed',
        message: 'Please copy the instructions manually.',
      });
    }
  };

  const handleOpenRevokeModal = (teacher: AdminTeacher) => {
    setRevokePreview(null);
    setPreviewError(null);
    setRevokeReason('');
    setRevokeConfirmEmail('');
    setRevokeSubmitError(null);
    setTeacherToRevoke(teacher);
  };

  const handleOpenRestoreModal = (teacher: AdminTeacher) => {
    setRestoreReason('');
    setRestoreConfirmEmail('');
    setRestoreSubmitError(null);
    setTeacherToRestore(teacher);
  };

  const handleOpenStatusModal = (mode: 'deactivate' | 'activate', teacher: AdminTeacher) => {
    setDeactivateUpcomingBookings(null);
    setDeactivateUnderstood(false);
    setStatusActionError(null);
    setStatusAction({ mode, teacher });
  };

  const revokeTargetEmail = revokePreview?.email || teacherToRevoke?.email || '';
  const trimmedRevokeReason = revokeReason.trim();
  const isRevokeReasonValid =
    trimmedRevokeReason.length >= MIN_REASON_LENGTH &&
    trimmedRevokeReason.length <= MAX_REASON_LENGTH;
  const isRevokeEmailValid = emailsMatch(revokeConfirmEmail, revokeTargetEmail);
  const canSubmitRevoke =
    Boolean(teacherToRevoke) &&
    !isRevoking &&
    !isPreviewLoading &&
    !previewError &&
    Boolean(revokePreview) &&
    isRevokeReasonValid &&
    isRevokeEmailValid;

  const handleRevokeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherToRevoke || !canSubmitRevoke || isRevoking) return;

    setIsRevoking(true);
    setRevokeSubmitError(null);
    try {
      const res = await api.revokeTeacher(teacherToRevoke.id, {
        confirm: true,
        confirmEmail: revokeConfirmEmail.trim(),
        reason: trimmedRevokeReason,
      });

      const bookingNote =
        res.cancelledBookingsCount > 0
          ? ` ${res.cancelledBookingsCount} booking(s) cancelled and ${res.notifiedStudentsCount} student(s) notified.`
          : '';
      showToast({
        type: 'success',
        title: 'Teacher Revoked',
        message: `${teacherToRevoke.name || teacherToRevoke.email} was moved to Revoked.${bookingNote}`,
      });

      const alreadyOnRevokedTab = statusFilter === 'DISABLED' && currentPage === 1;
      setTeacherToRevoke(null);
      setRevokePreview(null);
      setPreviewError(null);
      setRevokeReason('');
      setRevokeConfirmEmail('');
      setRevokeSubmitError(null);

      if (alreadyOnRevokedTab) {
        await Promise.all([loadTeachers(), refreshCounts()]);
      } else {
        setIsLoading(true);
        setStatusFilter('DISABLED');
        setCurrentPage(1);
        await refreshCounts();
      }
    } catch (err) {
      setRevokeSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Could not complete revocation. Nothing was changed.'
      );
    } finally {
      setIsRevoking(false);
    }
  };

  const restoreTargetEmail = teacherToRestore?.email || '';
  const trimmedRestoreReason = restoreReason.trim();
  const isRestoreReasonValid =
    trimmedRestoreReason.length >= MIN_REASON_LENGTH &&
    trimmedRestoreReason.length <= MAX_REASON_LENGTH;
  const isRestoreEmailValid = emailsMatch(restoreConfirmEmail, restoreTargetEmail);
  const canSubmitRestore =
    Boolean(teacherToRestore) &&
    !isRestoring &&
    isRestoreReasonValid &&
    isRestoreEmailValid;

  const handleRestoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherToRestore || !canSubmitRestore || isRestoring) return;

    setIsRestoring(true);
    setRestoreSubmitError(null);
    try {
      await api.restoreTeacher(teacherToRestore.id, {
        confirm: true,
        confirmEmail: restoreConfirmEmail.trim(),
        reason: trimmedRestoreReason,
      });

      showToast({
        type: 'success',
        title: 'Teacher Access Restored',
        message: `${teacherToRestore.name || teacherToRestore.email} is Active again (cancelled bookings remain cancelled).`,
      });

      setTeacherToRestore(null);
      setRestoreReason('');
      setRestoreConfirmEmail('');
      setRestoreSubmitError(null);
      await Promise.all([loadTeachers(), refreshCounts()]);
    } catch (err) {
      setRestoreSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Could not restore teacher access. Nothing was changed.'
      );
    } finally {
      setIsRestoring(false);
    }
  };

  const handleStatusActionConfirm = async () => {
    if (!statusAction || isStatusActionSubmitting) return;
    if (
      statusAction.mode === 'deactivate' &&
      deactivateUpcomingBookings !== null &&
      !deactivateUnderstood
    ) {
      return;
    }

    setIsStatusActionSubmitting(true);
    setStatusActionError(null);
    try {
      const target = statusAction.teacher;
      const targetName = target.name || target.email;

      if (statusAction.mode === 'deactivate') {
        const res = await api.deactivateTeacher(
          target.id,
          deactivateUpcomingBookings !== null ? { confirm: true } : {}
        );

        if (!res.deactivated) {
          setDeactivateUpcomingBookings(res.upcomingBookingsCount);
          setDeactivateUnderstood(false);
          return;
        }

        showToast({
          type: 'success',
          title: 'Teacher Deactivated',
          message: `${targetName} is now Inactive and hidden from students.`,
        });
      } else {
        await api.activateTeacher(target.id);
        showToast({
          type: 'success',
          title: 'Teacher Activated',
          message: `${targetName} is now Active again.`,
        });
      }

      setStatusAction(null);
      setDeactivateUpcomingBookings(null);
      setDeactivateUnderstood(false);
      await Promise.all([loadTeachers(), refreshCounts()]);
    } catch (err) {
      setStatusActionError(
        err instanceof ApiError
          ? err.message
          : 'Action failed. Nothing was changed.'
      );
    } finally {
      setIsStatusActionSubmitting(false);
    }
  };

  const isRevokedView = statusFilter === 'DISABLED';

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Teachers' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Teaching Faculty
              </h1>
              <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
                Provision teacher accounts for the Lumina mobile app and manage active, inactive, or revoked faculty access.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="ref-btn-primary px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 w-max"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              <span>Add teacher</span>
            </button>
          </div>
        </div>

        {/* Status Tabs + Search Bar */}
        <div className="ref-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter teachers by status"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-subtle border border-border-subtle flex-wrap w-max max-w-full"
            >
              {STATUS_TABS.map((tab) => {
                const isActive = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.value)}
                    className={`px-4 py-2 rounded-full text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-ink text-text-inverse font-medium'
                        : 'text-text-muted hover:text-ink font-normal'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-md">
              <div className="relative flex-1">
                <label htmlFor="teachers-search" className="sr-only">
                  Search teacher by name or email
                </label>
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                  <Search className="w-4 h-4" strokeWidth={1.6} />
                </div>
                <input
                  id="teachers-search"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search teacher by name or email..."
                  className="w-full pl-10 pr-4 py-2.5 ref-input text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="ref-btn-primary px-4 py-2.5 text-xs"
                >
                  Search
                </button>
                {(appliedSearch || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="ref-btn-secondary px-4 py-2.5 text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Calm guidance on Deactivate vs Revoke */}
          {!isRevokedView && (
            <div className="pt-3 border-t border-divider flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-[11px] font-normal text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Deactivate hides the teacher from students and keeps their account.</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-danger-text">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>Revoke permanently removes this teacher from Lumina and blocks their email from signing in.</span>
              </span>
            </div>
          )}
        </div>

        {/* Teachers Table */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={5} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load teachers"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadTeachers()}
          />
        ) : teachers.length === 0 ? (
          <EmptyState
            variant="search"
            title={isRevokedView ? 'No revoked teachers' : 'No teachers found'}
            description={
              isRevokedView
                ? 'No teachers have been permanently revoked matching your filter.'
                : 'No teachers match your filter criteria, or none have been provisioned yet.'
            }
            actionText={appliedSearch || statusFilter !== 'all' ? 'Reset Filters' : 'Add teacher'}
            onAction={appliedSearch || statusFilter !== 'all' ? handleResetFilters : handleOpenAddModal}
          />
        ) : (
          <div className="ref-table-wrap">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="ref-thead-row ref-thead-sticky font-normal">
                    <th className="py-3.5 px-5 font-normal">Teacher</th>
                    <th className="py-3.5 px-3 font-normal">Subjects</th>
                    {isRevokedView ? (
                      <>
                        <th className="py-3.5 px-3 font-normal">Revoked Date</th>
                        <th className="py-3.5 px-3 font-normal">Reason</th>
                        <th className="py-3.5 px-3 font-normal">Revoked By</th>
                      </>
                    ) : (
                      <>
                        <th className="py-3.5 px-3 font-normal">Qualifications</th>
                        <th className="py-3.5 px-3 font-normal">Verified</th>
                      </>
                    )}
                    <th className="py-3.5 px-3 font-normal">Status</th>
                    <th className="py-3.5 px-5 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-normal">
                  {teachers.map((teacher) => {
                    const isRevoked = teacher.status === 'DISABLED';
                    const isInactive = teacher.status === 'INACTIVE';
                    const revokedDateText = formatAuditDate(teacher.revokedAt || teacher.disabledAt);
                    const revokedReasonText = teacher.revokeReason || teacher.disabledReason || 'No reason recorded';
                    const revokedByText = teacher.revokedBy || 'Administrator';

                    return (
                      <tr key={teacher.id} className="ref-tr">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={teacher.name || teacher.email} size="md" />
                            <div>
                              <Link
                                href={`/admin/teachers/${teacher.id}`}
                                className="font-medium text-sm text-ink hover:underline block"
                              >
                                {teacher.name || 'Unnamed Teacher'}
                              </Link>
                              <span className="text-[11px] text-text-muted">{teacher.email}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-3">
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {teacher.subjects.map((sub) => (
                              <span
                                key={sub}
                                className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink border border-border-subtle"
                              >
                                {SUBJECT_LABELS[sub] || sub}
                              </span>
                            ))}
                          </div>
                        </td>

                        {isRevokedView ? (
                          <>
                            <td className="py-4 px-3 text-text-muted whitespace-nowrap">
                              {revokedDateText}
                            </td>
                            <td className="py-4 px-3 text-ink max-w-[240px]">
                              <p className="line-clamp-2 text-xs font-normal leading-relaxed" title={revokedReasonText}>
                                {revokedReasonText}
                              </p>
                            </td>
                            <td className="py-4 px-3 text-text-muted max-w-[160px] truncate" title={revokedByText}>
                              {revokedByText}
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-4 px-3 text-text-muted max-w-[220px]">
                              {isRevoked ? (
                                <div className="space-y-0.5">
                                  <p className="text-[11px] text-danger-text font-medium truncate">
                                    Revoked {revokedDateText} • {revokedByText}
                                  </p>
                                  <p className="text-[11px] text-text-muted truncate" title={revokedReasonText}>
                                    {revokedReasonText}
                                  </p>
                                </div>
                              ) : (
                                <span className="block truncate">
                                  {teacher.qualifications || 'Provisioned by Admin'}
                                </span>
                              )}
                            </td>

                            <td className="py-4 px-3">
                              <span
                                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                                  teacher.isVerified
                                    ? 'bg-success-light text-success-text border-success-border'
                                    : 'bg-neutral-light text-neutral-text border-neutral-border'
                                }`}
                              >
                                {teacher.isVerified ? 'Verified' : 'Unverified'}
                              </span>
                            </td>
                          </>
                        )}

                        <td className="py-4 px-3">
                          <StatusBadge
                            status={teacher.status}
                            customLabel={isRevoked ? 'Revoked' : undefined}
                            size="sm"
                          />
                        </td>

                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5 flex-wrap">
                            <Link
                              href={`/admin/teachers/${teacher.id}`}
                              className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                              title="View Faculty Profile"
                            >
                              <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span className="hidden md:inline">Profile</span>
                            </Link>

                            {isRevoked ? (
                              <button
                                type="button"
                                onClick={() => handleOpenRestoreModal(teacher)}
                                className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                                title="Restore teacher access"
                              >
                                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                                <span>Restore access</span>
                              </button>
                            ) : (
                              <>
                                {isInactive ? (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenStatusModal('activate', teacher)}
                                    className="ref-btn-success px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                    title="Reactivate teacher profile"
                                  >
                                    <UserCheck className="w-3.5 h-3.5" strokeWidth={1.6} />
                                    <span>Activate</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenStatusModal('deactivate', teacher)}
                                    className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                    title="Deactivate hides the teacher from students and keeps their account."
                                  >
                                    <UserMinus className="w-3.5 h-3.5" strokeWidth={1.6} />
                                    <span>Deactivate</span>
                                  </button>
                                )}

                                <div className="pl-2.5 ml-1 border-l border-border-subtle flex items-center">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenRevokeModal(teacher)}
                                    title="Revoke permanently removes this teacher from Lumina and blocks their email from signing in."
                                    className="ref-btn-danger px-3 py-1.5 text-xs inline-flex items-center gap-1"
                                  >
                                    <ShieldOff className="w-3.5 h-3.5" strokeWidth={1.6} />
                                    <span>Revoke</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-surface-subtle border-t border-divider flex items-center justify-between text-xs font-normal text-text-muted">
              <span>
                Showing {teachers.length} of {total} teachers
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

      {/* Add Teacher Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-teacher-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 sm:p-7 max-w-md w-full space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-center justify-between border-b border-divider pb-3">
              <h3 id="add-teacher-modal-title" className="text-lg font-medium text-ink">
                {provisionResult ? 'Teacher Provisioned' : 'Add Teacher Account'}
              </h3>
              <button
                type="button"
                onClick={closeAddModal}
                disabled={isProvisioning}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {provisionResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[16px] bg-success-light border border-success-border flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-success-text shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div className="text-xs space-y-1">
                    <p className="font-medium text-success-text">
                      {provisionResult.teacher.name || provisionResult.teacher.email} is ready with role {provisionResult.teacher.role}.
                    </p>
                    <p className="text-ink font-normal">
                      {provisionResult.createdInClerk
                        ? 'A new Clerk account was created.'
                        : 'Existing Clerk account upgraded to TEACHER.'}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-normal text-text-muted">
                    Onboarding Instructions
                  </span>
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle text-xs font-normal text-ink leading-relaxed">
                    {provisionResult.instructions}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyInstructions()}
                    className="ref-btn-secondary px-4 py-2 text-xs flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Copy Instructions</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeAddModal}
                    className="ref-btn-primary px-5 py-2 text-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleProvisionSubmit} className="space-y-4">
                <div>
                  <label htmlFor="provision-teacher-name" className="block text-xs font-normal text-text-muted mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="provision-teacher-name"
                    type="text"
                    required
                    maxLength={120}
                    disabled={isProvisioning}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="w-full px-3.5 py-2.5 ref-input text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="provision-teacher-email" className="block text-xs font-normal text-text-muted mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="provision-teacher-email"
                    type="email"
                    required
                    disabled={isProvisioning}
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="teacher@lumina.edu"
                    className="w-full px-3.5 py-2.5 ref-input text-xs"
                  />
                </div>

                <div>
                  <span className="block text-xs font-normal text-text-muted mb-2">
                    Subjects
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {ALL_SUBJECTS.map((subj) => {
                      const checked = selectedSubjects.includes(subj);
                      return (
                        <label
                          key={subj}
                          className={`p-3 rounded-[14px] border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                            checked
                              ? 'bg-accent text-ink border-accent-border'
                              : 'bg-surface-subtle text-ink border-border-subtle hover:bg-surface-hover'
                          }`}
                        >
                          <input
                            type="checkbox"
                            disabled={isProvisioning}
                            checked={checked}
                            onChange={() => toggleSubjectSelection(subj)}
                            className="w-4 h-4 rounded accent-ink"
                          />
                          <span>{SUBJECT_LABELS[subj]}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    disabled={isProvisioning}
                    className="ref-btn-secondary px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProvisioning}
                    className="ref-btn-primary px-5 py-2 text-xs"
                  >
                    {isProvisioning ? 'Provisioning...' : 'Provision Teacher'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dedicated 3-Step Revoke Teacher Modal */}
      {teacherToRevoke && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-teacher-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 sm:p-7 max-w-lg w-full max-h-[92vh] overflow-y-auto space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-start justify-between gap-3 border-b border-divider pb-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-danger-light text-danger-text border border-danger-border flex items-center justify-center shrink-0">
                  <ShieldOff className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 id="revoke-teacher-modal-title" className="text-lg font-medium text-ink">
                    Revoke teacher access
                  </h3>
                  <p className="text-xs text-text-muted font-normal mt-1 leading-relaxed">
                    Revoke permanently removes this teacher from Lumina and blocks their email from signing in.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeRevokeModal}
                disabled={isRevoking}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRevokeSubmit} className="space-y-4">
              {/* Step 1: Impact Preview */}
              <div className="rounded-[16px] border border-border-subtle bg-surface-subtle p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Step 1 — Impact preview
                  </span>
                  <span className="text-[11px] font-normal text-text-muted">
                    Live account check
                  </span>
                </div>

                {isPreviewLoading ? (
                  <div className="space-y-2 py-1" aria-live="polite">
                    <div className="h-4 w-2/3 rounded bg-surface border border-border-subtle" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-14 rounded-xl bg-surface border border-border-subtle" />
                      <div className="h-14 rounded-xl bg-surface border border-border-subtle" />
                      <div className="h-14 rounded-xl bg-surface border border-border-subtle" />
                    </div>
                    <p className="text-[11px] text-text-muted font-normal">
                      Loading bookings, assignments, and active student counts...
                    </p>
                  </div>
                ) : previewError ? (
                  <div className="p-3.5 rounded-[12px] bg-danger-light border border-danger-border space-y-2.5">
                    <p className="text-xs font-medium text-danger-text">
                      {previewError}
                    </p>
                    <p className="text-[11px] font-normal text-danger-text">
                      Nothing was changed. Retry the preview before revoking this teacher.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewRetrySeed((n) => n + 1)}
                      disabled={isRevoking}
                      className="ref-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Retry preview
                    </button>
                  </div>
                ) : revokePreview ? (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                      <span className="font-medium text-ink">
                        {revokePreview.teacherName || teacherToRevoke.name || 'Unnamed Teacher'}
                      </span>
                      <span className="text-text-muted font-normal">
                        {revokePreview.email}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-3 rounded-[12px] bg-surface border border-border-subtle">
                        <span className="block text-[11px] text-text-muted font-normal">
                          Upcoming bookings
                        </span>
                        <span className="text-lg font-semibold text-ink tabular-nums">
                          {revokePreview.upcomingBookings}
                        </span>
                      </div>
                      <div className="p-3 rounded-[12px] bg-surface border border-border-subtle">
                        <span className="block text-[11px] text-text-muted font-normal">
                          Pending assignments
                        </span>
                        <span className="text-lg font-semibold text-ink tabular-nums">
                          {revokePreview.pendingAssignments}
                        </span>
                      </div>
                      <div className="p-3 rounded-[12px] bg-surface border border-border-subtle">
                        <span className="block text-[11px] text-text-muted font-normal">
                          Active students
                        </span>
                        <span className="text-lg font-semibold text-ink tabular-nums">
                          {revokePreview.activeStudents}
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-danger-text font-normal">
                      {revokePreview.upcomingBookings > 0
                        ? `${revokePreview.upcomingBookings} upcoming booking(s) will be automatically cancelled and affected students will be notified.`
                        : 'Any upcoming bookings would be cancelled and affected students notified.'}
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Step 2: Reason & Exact Email Confirmation */}
              <div className="rounded-[16px] border border-border-subtle bg-surface p-4 space-y-3.5">
                <span className="block text-xs font-semibold text-ink">
                  Step 2 — Reason and email confirmation
                </span>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label htmlFor="revoke-reason-input" className="text-xs font-normal text-text-muted">
                      Reason for revocation (minimum 10 characters)
                    </label>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isRevokeReasonValid ? 'text-success-text' : 'text-text-muted'
                      }`}
                    >
                      {trimmedRevokeReason.length}/{MAX_REASON_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="revoke-reason-input"
                    rows={3}
                    maxLength={MAX_REASON_LENGTH}
                    disabled={isRevoking}
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="Explain why this teacher's access is being permanently revoked..."
                    className="w-full px-3.5 py-2.5 ref-input text-xs resize-none"
                  />
                </div>

                <div>
                  <label htmlFor="revoke-email-input" className="block text-xs font-normal text-text-muted mb-1.5">
                    Type <span className="font-medium text-ink">{revokeTargetEmail}</span> to confirm
                  </label>
                  <input
                    id="revoke-email-input"
                    type="email"
                    disabled={isRevoking}
                    value={revokeConfirmEmail}
                    onChange={(e) => setRevokeConfirmEmail(e.target.value)}
                    placeholder={revokeTargetEmail}
                    autoComplete="off"
                    className="w-full px-3.5 py-2.5 ref-input text-xs"
                  />
                </div>
              </div>

              {/* Step 3: Outcome Error (if any) & Final Action */}
              <div className="space-y-3">
                <span className="block text-xs font-semibold text-ink">
                  Step 3 — Confirm revocation
                </span>

                {revokeSubmitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-[12px] bg-danger-light border border-danger-border space-y-1"
                  >
                    <p className="text-xs font-medium text-danger-text">
                      {revokeSubmitError}
                    </p>
                    <p className="text-[11px] font-normal text-danger-text">
                      Nothing was changed. This teacher still has their previous status.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={closeRevokeModal}
                    disabled={isRevoking}
                    className="ref-btn-secondary px-4 py-2.5 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!canSubmitRevoke}
                    className="rounded-full bg-danger-text text-text-inverse border border-danger-text font-medium px-5 py-2.5 text-xs transition-none cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isRevoking ? 'Revoking...' : 'Revoke teacher'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Restore Teacher Access Modal */}
      {teacherToRestore && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restore-teacher-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 sm:p-7 max-w-md w-full space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-start justify-between gap-3 border-b border-divider pb-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-success-light text-success-text border border-success-border flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 id="restore-teacher-modal-title" className="text-lg font-medium text-ink">
                    Restore teacher access
                  </h3>
                  <p className="text-xs text-text-muted font-normal mt-1 leading-relaxed">
                    Unbans {teacherToRestore.name || teacherToRestore.email} in Clerk and restores Active teacher status. Previously cancelled bookings remain cancelled.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeRestoreModal}
                disabled={isRestoring}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(teacherToRestore.revokeReason || teacherToRestore.revokedAt) && (
              <div className="p-3.5 rounded-[14px] bg-surface-subtle border border-border-subtle text-xs space-y-1">
                <p className="font-medium text-ink">
                  Previously revoked {formatAuditDate(teacherToRestore.revokedAt || teacherToRestore.disabledAt)}
                  {teacherToRestore.revokedBy ? ` by ${teacherToRestore.revokedBy}` : ''}
                </p>
                {teacherToRestore.revokeReason && (
                  <p className="text-text-muted font-normal">
                    Reason: {teacherToRestore.revokeReason}
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleRestoreSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="restore-reason-input" className="text-xs font-normal text-text-muted">
                    Reason for restoring access (minimum 10 characters)
                  </label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isRestoreReasonValid ? 'text-success-text' : 'text-text-muted'
                    }`}
                  >
                    {trimmedRestoreReason.length}/{MAX_REASON_LENGTH}
                  </span>
                </div>
                <textarea
                  id="restore-reason-input"
                  rows={3}
                  maxLength={MAX_REASON_LENGTH}
                  disabled={isRestoring}
                  value={restoreReason}
                  onChange={(e) => setRestoreReason(e.target.value)}
                  placeholder="Explain why teacher access is being restored..."
                  className="w-full px-3.5 py-2.5 ref-input text-xs resize-none"
                />
              </div>

              <div>
                <label htmlFor="restore-email-input" className="block text-xs font-normal text-text-muted mb-1.5">
                  Type <span className="font-medium text-ink">{restoreTargetEmail}</span> to confirm
                </label>
                <input
                  id="restore-email-input"
                  type="email"
                  disabled={isRestoring}
                  value={restoreConfirmEmail}
                  onChange={(e) => setRestoreConfirmEmail(e.target.value)}
                  placeholder={restoreTargetEmail}
                  autoComplete="off"
                  className="w-full px-3.5 py-2.5 ref-input text-xs"
                />
              </div>

              {restoreSubmitError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-[12px] bg-danger-light border border-danger-border space-y-1"
                >
                  <p className="text-xs font-medium text-danger-text">
                    {restoreSubmitError}
                  </p>
                  <p className="text-[11px] font-normal text-danger-text">
                    Nothing was changed. The teacher remains revoked.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closeRestoreModal}
                  disabled={isRestoring}
                  className="ref-btn-secondary px-4 py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitRestore}
                  className="ref-btn-primary px-5 py-2.5 text-xs"
                >
                  {isRestoring ? 'Restoring...' : 'Restore access'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lighter Deactivate / Activate Confirmation Modal */}
      {statusAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-action-modal-title"
        >
          <div className="bg-surface rounded-[24px] border border-border-subtle max-w-md w-full p-6 shadow-[var(--shadow-elevated)] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border ${
                  statusAction.mode === 'deactivate'
                    ? 'bg-warning-light text-warning-text border-warning-border'
                    : 'bg-success-light text-success-text border-success-border'
                }`}
              >
                {statusAction.mode === 'deactivate' ? (
                  <UserMinus className="w-5 h-5" strokeWidth={1.6} />
                ) : (
                  <UserCheck className="w-5 h-5" strokeWidth={1.6} />
                )}
              </div>
              <button
                type="button"
                onClick={closeStatusActionModal}
                disabled={isStatusActionSubmitting}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 id="status-action-modal-title" className="text-lg font-medium text-ink tracking-tight">
                {statusAction.mode === 'deactivate'
                  ? 'Deactivate teacher?'
                  : 'Activate teacher?'}
              </h3>
              <p className="text-xs font-medium text-ink">
                {statusAction.teacher.name || statusAction.teacher.email} ({statusAction.teacher.email})
              </p>
              <p className="text-sm text-text-muted leading-relaxed font-normal">
                {statusAction.mode === 'deactivate'
                  ? 'Deactivate hides the teacher from students and keeps their account.'
                  : 'Restores this teacher to Active so students can find them and book new sessions.'}
              </p>
            </div>

            {statusAction.mode === 'deactivate' && deactivateUpcomingBookings !== null && (
              <div className="p-4 rounded-[16px] bg-warning-light border border-warning-border space-y-3">
                <p className="text-xs font-medium text-warning-text leading-relaxed">
                  This teacher currently has{' '}
                  <span className="font-semibold tabular-nums">
                    {deactivateUpcomingBookings}
                  </span>{' '}
                  upcoming booking{deactivateUpcomingBookings === 1 ? '' : 's'}. Existing bookings are kept intact, and new student bookings will be paused.
                </p>

                <label className="flex items-center gap-2.5 text-xs font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deactivateUnderstood}
                    disabled={isStatusActionSubmitting}
                    onChange={(e) => setDeactivateUnderstood(e.target.checked)}
                    className="w-4 h-4 rounded accent-ink"
                  />
                  <span>I understand</span>
                </label>
              </div>
            )}

            {statusActionError && (
              <div
                role="alert"
                className="p-3.5 rounded-[12px] bg-danger-light border border-danger-border space-y-1"
              >
                <p className="text-xs font-medium text-danger-text">
                  {statusActionError}
                </p>
                <p className="text-[11px] font-normal text-danger-text">
                  Nothing was changed.
                </p>
              </div>
            )}

            <div className="pt-1 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeStatusActionModal}
                disabled={isStatusActionSubmitting}
                className="ref-btn-secondary px-5 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleStatusActionConfirm()}
                disabled={
                  isStatusActionSubmitting ||
                  (statusAction.mode === 'deactivate' &&
                    deactivateUpcomingBookings !== null &&
                    !deactivateUnderstood)
                }
                className={`px-5 py-2.5 text-sm ${
                  statusAction.mode === 'deactivate' ? 'ref-btn-primary' : 'ref-btn-success'
                }`}
              >
                {isStatusActionSubmitting
                  ? 'Saving...'
                  : statusAction.mode === 'deactivate'
                    ? 'Deactivate teacher'
                    : 'Activate teacher'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
