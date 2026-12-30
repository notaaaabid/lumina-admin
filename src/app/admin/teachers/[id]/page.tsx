'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Mail,
  ShieldCheck,
  ShieldOff,
  Calendar
} from 'lucide-react';
import { AdminLayout, useAdminCounts } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import { SUBJECT_LABELS, type AdminTeacher } from '@/types';

export default function TeacherProfilePage() {
  const params = useParams();
  const router = useRouter();
  const api = useAdminApi();
  const { showToast } = useToast();
  const { refreshCounts } = useAdminCounts();

  const teacherId = params?.id as string;
  const [teacher, setTeacher] = useState<AdminTeacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isRevokeOpen, setIsRevokeOpen] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  const loadTeacher = useCallback(async () => {
    if (!teacherId) return;
    setIsLoading(true);
    setNotFound(false);
    setErrorMessage(null);
    try {
      const data = await api.getTeacherById(teacherId);
      setTeacher(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load teacher profile.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [api, teacherId]);

  useEffect(() => {
    if (!teacherId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await api.getTeacherById(teacherId);
        if (cancelled) return;
        setTeacher(data);
        setNotFound(false);
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setErrorMessage(
            err instanceof ApiError ? err.message : 'Failed to load teacher profile.'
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
  }, [api, teacherId]);

  const handleRevokeConfirm = async () => {
    if (!teacher) return;
    setIsRevoking(true);
    try {
      const res = await api.revokeTeacher(teacher.id);
      showToast({
        type: 'success',
        title: 'Teacher Access Revoked',
        message: `Role updated to ${res.role}; ${res.revokedSessionCount} session(s) revoked.`,
      });
      setIsRevokeOpen(false);
      await Promise.all([loadTeacher(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to revoke access',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsRevoking(false);
    }
  };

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
          title="Teacher Not Found"
          description="No teacher profile exists for the requested identifier."
          actionText="Back to Teachers"
          onAction={() => router.push('/admin/teachers')}
        />
      </AdminLayout>
    );
  }

  if (errorMessage || !teacher) {
    return (
      <AdminLayout>
        <EmptyState
          variant="error"
          title="Could not load teacher profile"
          description={errorMessage || 'An unexpected error occurred.'}
          actionText="Retry"
          onAction={() => void loadTeacher()}
        />
      </AdminLayout>
    );
  }

  const teacherName = teacher.name || teacher.email;

  return (
    <AdminLayout>
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Teachers', href: '/admin/teachers' },
            { label: teacherName },
          ]}
        />

        {/* Hero Card */}
        <div className="ref-card-lg p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-5">
              <UserAvatar name={teacherName} size="xl" />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                    {teacherName}
                  </h1>
                  <StatusBadge status={teacher.status} size="sm" />
                </div>
                <p className="text-sm font-medium text-text-muted">
                  Role: {teacher.role}
                </p>
                <div className="flex items-center gap-4 text-xs text-text-muted font-normal pt-1 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" strokeWidth={1.6} /> {teacher.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" strokeWidth={1.6} /> Provisioned {teacher.createdAt.split('T')[0]}
                  </span>
                </div>
              </div>
            </div>

            {teacher.status === 'ACTIVE' && (
              <button
                onClick={() => setIsRevokeOpen(true)}
                className="ref-btn-danger px-5 py-2.5 text-xs sm:text-sm flex items-center gap-2 w-max"
              >
                <ShieldOff className="w-4 h-4" strokeWidth={1.6} />
                <span>Revoke Teacher Access</span>
              </button>
            )}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 ref-card p-6 space-y-4">
            <h2 className="text-base font-medium text-ink">Qualifications &amp; Verification</h2>
            <div className="p-4 rounded-[16px] bg-success-light border border-success-border text-xs font-medium text-success-text flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span>
                {teacher.isVerified ? 'Verified Faculty Account' : 'Pending Verification'}
              </span>
            </div>

            <div className="ref-card-inner p-4 text-sm text-text-muted font-normal leading-relaxed">
              {teacher.qualifications || 'No qualification notes recorded on this teacher profile.'}
            </div>
          </div>

          <div className="ref-card p-6 space-y-4">
            <h2 className="text-base font-medium text-ink">Assigned Subjects</h2>
            {teacher.subjects.length === 0 ? (
              <p className="text-xs text-text-muted font-normal">No subjects assigned.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {teacher.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="text-xs font-medium px-3 py-1 rounded-full bg-surface-subtle text-ink border border-border-subtle"
                  >
                    {SUBJECT_LABELS[sub] || sub}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={isRevokeOpen}
        onClose={() => setIsRevokeOpen(false)}
        onConfirm={() => void handleRevokeConfirm()}
        title="Revoke teacher access?"
        message={`This will downgrade ${teacherName} to STUDENT, disable their teacher profile, and revoke all active sessions.`}
        confirmText="Revoke Access"
        cancelText="Cancel"
        variant="danger"
        isLoading={isRevoking}
      />
    </AdminLayout>
  );
}
