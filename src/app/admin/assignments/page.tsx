'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Eye,
  ExternalLink,
  AlertTriangle,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { AdminLayout, useAdminCounts } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/context/ToastContext';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import {
  LEVEL_LABELS,
  SUBJECT_LABELS,
  type AdminAssignment,
  type AssignmentStatus,
} from '@/types';

const STATUS_TABS: AssignmentStatus[] = ['SUBMITTED', 'VERIFIED', 'REJECTED', 'ASSIGNED', 'REVIEWED', 'DRAFT'];
const PAGE_LIMIT = 15;

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

export default function AssignmentsPage() {
  const api = useAdminApi();
  const { showToast } = useToast();
  const { refreshCounts } = useAdminCounts();

  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [activeStatus, setActiveStatus] = useState<AssignmentStatus>('SUBMITTED');
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Detail modal
  const [selectedAssignment, setSelectedAssignment] = useState<AdminAssignment | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  // Verify confirmation & Reject modal
  const [assignmentToVerify, setAssignmentToVerify] = useState<AdminAssignment | null>(null);
  const [assignmentToReject, setAssignmentToReject] = useState<AdminAssignment | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchAssignmentsPage = useCallback(async () => {
    return api.getAssignments({
      page: currentPage,
      limit: PAGE_LIMIT,
      status: activeStatus,
    });
  }, [api, currentPage, activeStatus]);

  const loadAssignments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchAssignmentsPage();
      setAssignments(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load assignments.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchAssignmentsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchAssignmentsPage();
        if (cancelled) return;
        setAssignments(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load assignments.'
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
  }, [fetchAssignmentsPage]);

  const handleStatusChange = (status: AssignmentStatus) => {
    setIsLoading(true);
    setActiveStatus(status);
    setCurrentPage(1);
  };

  const handleInspect = async (item: AdminAssignment) => {
    setSelectedAssignment(item);
    setIsLoadingDetail(true);
    try {
      const fresh = await api.getAssignmentById(item.id);
      setSelectedAssignment(fresh);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not refresh assignment detail',
        message: err instanceof ApiError ? err.message : 'Showing summary data.',
      });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleVerifyConfirm = async () => {
    if (!assignmentToVerify) return;
    setIsProcessing(true);
    try {
      const res = await api.verifyAssignment(assignmentToVerify.id);
      showToast({
        type: 'success',
        title: res.alreadyVerified ? 'Already Verified' : 'Assignment Verified',
        message: res.xpAwarded
          ? `Awarded ${res.xpAmount} XP to the student.`
          : 'Assignment status confirmed as VERIFIED.',
      });
      setAssignmentToVerify(null);
      setSelectedAssignment(null);
      await Promise.all([loadAssignments(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Verification failed',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentToReject || !rejectReason.trim()) return;
    setIsProcessing(true);
    try {
      await api.rejectAssignment(assignmentToReject.id, {
        reason: rejectReason.trim(),
      });
      showToast({
        type: 'warning',
        title: 'Assignment Rejected',
        message: 'Feedback has been sent to the student.',
      });
      setAssignmentToReject(null);
      setRejectReason('');
      setSelectedAssignment(null);
      await Promise.all([loadAssignments(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Rejection failed',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: 'Assignments' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              Assignment Verification
            </h1>
            <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
              Inspect submitted student assignments, verify work to award XP, or reject with constructive feedback.
            </p>
          </div>
          <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-accent text-ink border border-accent-border w-max capitalize tabular-nums">
            {total} {activeStatus.toLowerCase()}
          </span>
        </div>

        {/* Segmented Status Tabs */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-subtle border border-border-subtle flex-wrap">
          {STATUS_TABS.map((status) => {
            const isActive = activeStatus === status;
            return (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`px-4 py-2 rounded-full text-xs capitalize transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-ink text-text-inverse font-medium'
                    : 'text-text-muted hover:text-ink font-normal'
                }`}
              >
                {status.toLowerCase()}
              </button>
            );
          })}
        </div>

        {/* Assignments Table */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={5} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load assignments"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadAssignments()}
          />
        ) : assignments.length === 0 ? (
          <EmptyState
            title={`No ${activeStatus.toLowerCase()} assignments`}
            description={`There are currently no assignments in the ${activeStatus.toLowerCase()} queue.`}
          />
        ) : (
          <div className="ref-table-wrap">
            <div className="overflow-x-auto max-h-[600px]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="ref-thead-row ref-thead-sticky font-normal">
                    <th className="py-3.5 px-5 font-normal">Assignment</th>
                    <th className="py-3.5 px-3 font-normal">Student</th>
                    <th className="py-3.5 px-3 font-normal">Teacher</th>
                    <th className="py-3.5 px-3 font-normal">Subject &amp; Level</th>
                    <th className="py-3.5 px-3 font-normal">Submitted</th>
                    <th className="py-3.5 px-3 font-normal">Status</th>
                    <th className="py-3.5 px-5 font-normal text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-normal">
                  {assignments.map((item) => (
                    <tr key={item.id} className="ref-tr">
                      <td className="py-4 px-5">
                        <span className="font-medium text-sm text-ink block">{item.title}</span>
                        {item.description && (
                          <span className="text-[11px] text-text-muted line-clamp-1">
                            {item.description}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-3">
                        <span className="font-medium text-ink block">
                          {item.student?.name || item.student?.email || item.studentId}
                        </span>
                        {item.student?.name && item.student?.email && (
                          <span className="text-[11px] text-text-muted">{item.student.email}</span>
                        )}
                      </td>

                      <td className="py-4 px-3 text-text-muted">
                        {item.teacher?.name || item.teacher?.email || item.teacherId}
                      </td>

                      <td className="py-4 px-3">
                        <span className="font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink border border-border-subtle text-[11px] inline-block">
                          {SUBJECT_LABELS[item.subject] || item.subject}
                        </span>
                        <span className="text-[11px] text-text-muted block mt-1">
                          {LEVEL_LABELS[item.level] || item.level}
                        </span>
                      </td>

                      <td className="py-4 px-3 text-text-muted text-[11px]">
                        {item.submittedDay
                          ? `${item.submittedDay} ${item.submittedAt || ''}`
                          : '—'}
                      </td>

                      <td className="py-4 px-3">
                        <StatusBadge status={item.status} size="sm" />
                      </td>

                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => void handleInspect(item)}
                            className="ref-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Inspect</span>
                          </button>

                          {item.status === 'SUBMITTED' && (
                            <>
                              <button
                                onClick={() => setAssignmentToVerify(item)}
                                className="ref-btn-success px-3 py-1.5 text-xs inline-flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                                <span>Verify</span>
                              </button>
                              <button
                                onClick={() => {
                                  setAssignmentToReject(item);
                                  setRejectReason('');
                                }}
                                className="ref-btn-danger px-3 py-1.5 text-xs inline-flex items-center gap-1"
                              >
                                <XCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-surface-subtle border-t border-divider flex items-center justify-between text-xs font-normal text-text-muted">
              <span>
                Showing {assignments.length} of {total} assignments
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

      {/* Assignment Detail Modal */}
      {selectedAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs">
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-start justify-between border-b border-divider pb-4 gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-medium text-ink">{selectedAssignment.title}</h3>
                  <StatusBadge status={selectedAssignment.status} size="sm" />
                </div>
                <p className="text-xs text-text-muted font-normal mt-1">
                  {SUBJECT_LABELS[selectedAssignment.subject]} • {LEVEL_LABELS[selectedAssignment.level]}
                </p>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isLoadingDetail ? (
              <LoadingSkeleton type="cards" />
            ) : (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="ref-card-inner p-3.5">
                    <span className="text-[11px] font-normal text-text-muted block">Student</span>
                    <span className="font-medium text-ink mt-0.5 block">
                      {selectedAssignment.student?.name || selectedAssignment.student?.email || selectedAssignment.studentId}
                    </span>
                  </div>
                  <div className="ref-card-inner p-3.5">
                    <span className="text-[11px] font-normal text-text-muted block">Assigned By</span>
                    <span className="font-medium text-ink mt-0.5 block">
                      {selectedAssignment.teacher?.name || selectedAssignment.teacher?.email || selectedAssignment.teacherId}
                    </span>
                  </div>
                </div>

                {selectedAssignment.description && (
                  <div>
                    <h4 className="text-xs font-normal text-text-muted mb-1">Instructions</h4>
                    <p className="ref-card-inner p-3.5 text-ink font-normal leading-relaxed">
                      {selectedAssignment.description}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-normal text-text-muted mb-1">Student Submission</h4>
                  <div className="p-4 rounded-[16px] bg-surface-subtle border border-border-subtle space-y-2">
                    <p className="text-ink font-normal leading-relaxed whitespace-pre-wrap">
                      {selectedAssignment.submissionText || 'No text submission provided.'}
                    </p>
                    {selectedAssignment.submissionUrl && (
                      isSafeHttpUrl(selectedAssignment.submissionUrl) ? (
                        <a
                          href={selectedAssignment.submissionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-ink underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} />
                          <span>Open Attachment</span>
                        </a>
                      ) : (
                        <span className="text-text-muted font-mono block">
                          Attachment: {selectedAssignment.submissionUrl}
                        </span>
                      )
                    )}
                  </div>
                </div>

                {selectedAssignment.feedback && (
                  <div className="p-3.5 rounded-[16px] bg-warning-light border border-warning-border text-warning-text font-normal">
                    <span className="font-medium block mb-0.5">Feedback:</span>
                    <span>{selectedAssignment.feedback}</span>
                  </div>
                )}
              </div>
            )}

            <div className="pt-4 border-t border-divider flex items-center justify-end gap-2.5 flex-wrap">
              <button
                onClick={() => setSelectedAssignment(null)}
                className="ref-btn-secondary px-4 py-2 text-xs"
              >
                Close
              </button>
              {selectedAssignment.status === 'SUBMITTED' && (
                <>
                  <button
                    onClick={() => {
                      setAssignmentToReject(selectedAssignment);
                      setRejectReason('');
                    }}
                    disabled={isProcessing}
                    className="ref-btn-danger px-4 py-2 text-xs"
                  >
                    Reject with Feedback
                  </button>
                  <button
                    onClick={() => setAssignmentToVerify(selectedAssignment)}
                    disabled={isProcessing}
                    className="ref-btn-primary px-5 py-2 text-xs"
                  >
                    Verify &amp; Award 30 XP
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Verify Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(assignmentToVerify)}
        onClose={() => setAssignmentToVerify(null)}
        onConfirm={() => void handleVerifyConfirm()}
        title="Verify student assignment?"
        message={`Verifying "${assignmentToVerify?.title}" will mark it as VERIFIED, award 30 XP to the student (once), and notify them.`}
        confirmText="Verify & Award XP"
        cancelText="Cancel"
        variant="primary"
        isLoading={isProcessing}
      />

      {/* Reject Assignment Modal */}
      {assignmentToReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs">
          <form
            onSubmit={handleRejectSubmit}
            className="bg-surface rounded-[24px] border border-border-subtle p-6 max-w-md w-full space-y-4 shadow-[var(--shadow-elevated)]"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-full bg-danger-light text-danger-text border border-danger-border flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <button
                type="button"
                onClick={() => setAssignmentToReject(null)}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-medium text-ink">Reject assignment</h3>
              <p className="text-xs text-text-muted font-normal mt-1">
                Assignment: <span className="font-medium text-ink">{assignmentToReject.title}</span>
              </p>
            </div>

            <div>
              <label
                htmlFor="assignment-reject-reason"
                className="block text-xs font-normal text-text-muted mb-1.5"
              >
                Feedback reason (required)
              </label>
              <textarea
                id="assignment-reject-reason"
                required
                maxLength={500}
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Please upload clearer work photos for problem #2."
                className="w-full p-3 ref-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAssignmentToReject(null)}
                disabled={isProcessing}
                className="ref-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing || !rejectReason.trim()}
                className="ref-btn-danger px-5 py-2 text-xs"
              >
                {isProcessing ? 'Rejecting...' : 'Reject Assignment'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
