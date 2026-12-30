'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Eye,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  X,
  Mail,
  ChevronLeft,
  ChevronRight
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
  type ApplicationStatus,
  type TeacherApplication,
} from '@/types';

const PAGE_LIMIT = 15;

export default function TeacherApplicationsPage() {
  const api = useAdminApi();
  const { showToast } = useToast();
  const { refreshCounts } = useAdminCounts();

  const [applications, setApplications] = useState<TeacherApplication[]>([]);
  const [activeTab, setActiveTab] = useState<ApplicationStatus>('PENDING');
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedApp, setSelectedApp] = useState<TeacherApplication | null>(null);
  const [rejectingApp, setRejectingApp] = useState<TeacherApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchApplicationsPage = useCallback(async () => {
    return api.getTeacherApplications({
      page: currentPage,
      limit: PAGE_LIMIT,
      status: activeTab,
    });
  }, [api, currentPage, activeTab]);

  const loadApplications = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchApplicationsPage();
      setApplications(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Could not load applications.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchApplicationsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchApplicationsPage();
        if (cancelled) return;
        setApplications(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Could not load applications.'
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
  }, [fetchApplicationsPage]);

  const handleTabChange = (tab: ApplicationStatus) => {
    setIsLoading(true);
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleApprove = async (app: TeacherApplication) => {
    setIsProcessing(true);
    try {
      const res = await api.approveTeacherApplication(app.id);
      showToast({
        type: 'success',
        title: res.alreadyApproved ? 'Already Approved' : 'Teacher Application Approved',
        message: `${app.fullName} has been provisioned as a TEACHER.`,
      });
      setSelectedApp(null);
      await Promise.all([loadApplications(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Approval failed',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingApp || !rejectionReason.trim()) return;
    setIsProcessing(true);
    try {
      await api.rejectTeacherApplication(rejectingApp.id, {
        reason: rejectionReason.trim(),
      });
      showToast({
        type: 'warning',
        title: 'Application Rejected',
        message: `${rejectingApp.fullName}'s application has been rejected.`,
      });
      setRejectingApp(null);
      setRejectionReason('');
      setSelectedApp(null);
      await Promise.all([loadApplications(), refreshCounts()]);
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
        <Breadcrumbs items={[{ label: 'Teacher Applications' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
              Teacher Applications
            </h1>
            <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
              Review teacher applications submitted from the Lumina student app.
            </p>
          </div>
          <span className="text-xs font-medium px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-ink w-max capitalize tabular-nums">
            {total} {activeTab.toLowerCase()}
          </span>
        </div>

        {/* Segmented Status Tabs (matches reference segmented pill control) */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-subtle border border-border-subtle flex-wrap">
          {(['PENDING', 'APPROVED', 'REJECTED'] as ApplicationStatus[]).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`px-4 py-2 rounded-full text-xs capitalize transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-ink text-text-inverse font-medium'
                    : 'text-text-muted hover:text-ink font-normal'
                }`}
              >
                {tab.toLowerCase()}
              </button>
            );
          })}
        </div>

        {/* Applications List */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={4} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load teacher applications"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadApplications()}
          />
        ) : applications.length === 0 ? (
          <EmptyState
            title={`No ${activeTab.toLowerCase()} applications`}
            description={`There are currently no teacher candidate submissions categorized under ${activeTab.toLowerCase()}.`}
          />
        ) : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="ref-card p-5 sm:p-6 transition-colors hover:border-border-strong flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <UserAvatar name={app.fullName} size="lg" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-base sm:text-lg font-medium text-ink">
                          {app.fullName}
                        </h2>
                        <StatusBadge status={app.status} size="sm" />
                      </div>
                      <p className="text-xs font-medium text-text-muted">
                        {app.experienceYears} years experience
                      </p>
                      <div className="flex items-center gap-3 text-xs text-text-muted font-normal pt-0.5 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" strokeWidth={1.6} /> {app.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" strokeWidth={1.6} /> Applied {app.createdDay} • {app.createdAt}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex flex-wrap gap-1.5 max-w-[240px]">
                      {app.subjects.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-subtle text-ink border border-border-subtle"
                        >
                          {SUBJECT_LABELS[s] || s}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="ref-btn-secondary px-3.5 py-2 text-xs flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Inspect</span>
                      </button>

                      {app.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => void handleApprove(app)}
                            disabled={isProcessing}
                            className="ref-btn-success px-3.5 py-2 text-xs flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => {
                              setRejectingApp(app);
                              setRejectionReason('');
                            }}
                            disabled={isProcessing}
                            className="ref-btn-danger px-3.5 py-2 text-xs flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-xs font-normal text-text-muted pt-2">
                <span>
                  Showing {applications.length} of {total} applications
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
            )}
          </div>
        )}
      </div>

      {/* Application Detail Inspection Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs">
          <div className="bg-surface rounded-[24px] border border-border-subtle p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-[var(--shadow-elevated)]">
            <div className="flex items-start justify-between border-b border-divider pb-4">
              <div className="flex items-center gap-4">
                <UserAvatar name={selectedApp.fullName} size="lg" />
                <div>
                  <h3 className="text-xl font-medium text-ink">{selectedApp.fullName}</h3>
                  <p className="text-xs text-text-muted font-normal">
                    {selectedApp.email} • {selectedApp.experienceYears} years experience
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                aria-label="Close application details"
                className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <h4 className="text-xs font-normal text-text-muted">Qualifications</h4>
              <div className="flex items-start gap-2.5 p-3.5 rounded-[16px] bg-surface-subtle text-ink font-normal border border-border-subtle">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-success-dot" strokeWidth={1.6} />
                <span className="leading-relaxed">{selectedApp.qualifications}</span>
              </div>

              {selectedApp.coverNote && (
                <>
                  <h4 className="text-xs font-normal text-text-muted pt-2">Cover Note</h4>
                  <p className="p-4 bg-surface-subtle rounded-[16px] border border-divider text-ink font-normal leading-relaxed italic">
                    &ldquo;{selectedApp.coverNote}&rdquo;
                  </p>
                </>
              )}

              <h4 className="text-xs font-normal text-text-muted pt-2">Subjects</h4>
              <div className="flex flex-wrap gap-2">
                {selectedApp.subjects.map((subj) => (
                  <span key={subj} className="px-3 py-1 rounded-full bg-surface-subtle text-ink border border-border-subtle font-medium">
                    {SUBJECT_LABELS[subj] || subj}
                  </span>
                ))}
              </div>

              {selectedApp.rejectionReason && (
                <div className="p-3.5 rounded-[16px] bg-danger-light border border-danger-border text-danger-text font-normal mt-2">
                  <span className="font-medium block mb-0.5">Rejection Reason:</span>
                  <span>{selectedApp.rejectionReason}</span>
                </div>
              )}

              {selectedApp.reviewedDay && (
                <p className="text-[11px] text-text-muted font-normal pt-2">
                  Reviewed on {selectedApp.reviewedDay} {selectedApp.reviewedAt || ''}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-divider flex items-center justify-end gap-2.5 flex-wrap">
              <button
                onClick={() => setSelectedApp(null)}
                className="ref-btn-secondary px-4 py-2 text-xs"
              >
                Close
              </button>
              {selectedApp.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => {
                      setRejectingApp(selectedApp);
                      setRejectionReason('');
                    }}
                    disabled={isProcessing}
                    className="ref-btn-danger px-4 py-2 text-xs"
                  >
                    Reject Application
                  </button>
                  <button
                    onClick={() => void handleApprove(selectedApp)}
                    disabled={isProcessing}
                    className="ref-btn-primary px-5 py-2 text-xs"
                  >
                    {isProcessing ? 'Approving...' : 'Approve & Provision Teacher'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Teacher Application Modal */}
      {rejectingApp && (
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
                onClick={() => setRejectingApp(null)}
                aria-label="Close modal"
                className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-medium text-ink">Reject teacher application</h3>
              <p className="text-xs text-text-muted font-normal mt-1">
                Candidate: <span className="font-medium text-ink">{rejectingApp.fullName}</span>
              </p>
            </div>

            <div>
              <label
                htmlFor="rejection-reason"
                className="block text-xs font-normal text-text-muted mb-1.5"
              >
                Rejection reason (required)
              </label>
              <textarea
                id="rejection-reason"
                required
                maxLength={500}
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Provide clear feedback on why this application was rejected..."
                className="w-full p-3 ref-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRejectingApp(null)}
                disabled={isProcessing}
                className="ref-btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing || !rejectionReason.trim()}
                className="ref-btn-danger px-5 py-2 text-xs"
              >
                {isProcessing ? 'Rejecting...' : 'Reject Application'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
