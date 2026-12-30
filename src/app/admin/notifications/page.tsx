'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCheck,
  Sparkles,
  Award,
  MessageSquare,
  Calendar,
  ShieldAlert,
  ClipboardCheck,
  Trash2
} from 'lucide-react';
import { AdminLayout, useAdminCounts } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useToast } from '@/context/ToastContext';
import { ApiError, useAdminApi } from '@/lib/api/apiClient';
import type { NotificationItem, NotificationType } from '@/types';

const PAGE_LIMIT = 20;

export default function NotificationsPage() {
  const api = useAdminApi();
  const { showToast } = useToast();
  const { unreadNotificationsCount, refreshCounts } = useAdminCounts();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [notifToDelete, setNotifToDelete] = useState<NotificationItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchNotificationsPage = useCallback(async () => {
    return api.getNotifications({
      unread: unreadOnly ? true : undefined,
      limit: PAGE_LIMIT,
    });
  }, [api, unreadOnly]);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetchNotificationsPage();
      setNotifications(res.items);
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : 'Failed to load notifications.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchNotificationsPage]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchNotificationsPage();
        if (cancelled) return;
        setNotifications(res.items);
        setNextCursor(res.nextCursor);
        setHasMore(res.hasMore);
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : 'Failed to load notifications.'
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
  }, [fetchNotificationsPage]);

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    try {
      const res = await api.getNotifications({
        unread: unreadOnly ? true : undefined,
        limit: PAGE_LIMIT,
        cursor: nextCursor,
      });
      setNotifications((prev) => [...prev, ...res.items]);
      setNextCursor(res.nextCursor);
      setHasMore(res.hasMore);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not load more notifications',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const updated = await api.markNotificationRead(id);
      setNotifications((prev) =>
        unreadOnly
          ? prev.filter((n) => n.id !== id)
          : prev.map((n) => (n.id === id ? updated : n))
      );
      await refreshCounts();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to mark as read',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await api.markAllNotificationsRead();
      showToast({
        type: 'success',
        title: 'All Marked as Read',
        message: `${res.updatedCount} notification(s) marked as read.`,
      });
      await Promise.all([loadNotifications(), refreshCounts()]);
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to mark all read',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!notifToDelete) return;
    setIsDeleting(true);
    try {
      await api.deleteNotification(notifToDelete.id);
      setNotifications((prev) => prev.filter((n) => n.id !== notifToDelete.id));
      showToast({
        type: 'success',
        title: 'Notification Deleted',
      });
      setNotifToDelete(null);
      await refreshCounts();
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Failed to delete notification',
        message: err instanceof ApiError ? err.message : 'Please try again.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'ASSIGNMENT':
        return { bg: 'bg-warning-light text-warning-text border border-warning-border', icon: <ClipboardCheck className="w-4 h-4" strokeWidth={1.6} /> };
      case 'SESSION':
        return { bg: 'bg-surface-subtle text-ink border border-border-subtle', icon: <Calendar className="w-4 h-4" strokeWidth={1.6} /> };
      case 'MESSAGE':
        return { bg: 'bg-neutral-light text-neutral-text border border-neutral-border', icon: <MessageSquare className="w-4 h-4" strokeWidth={1.6} /> };
      case 'ACHIEVEMENT':
        return { bg: 'bg-success-light text-success-text border border-success-border', icon: <Award className="w-4 h-4" strokeWidth={1.6} /> };
      case 'XP':
        return { bg: 'bg-accent text-ink border border-accent-border', icon: <Sparkles className="w-4 h-4" strokeWidth={1.6} /> };
      case 'SYSTEM':
      default:
        return { bg: 'bg-surface-subtle text-ink border border-border-subtle', icon: <ShieldAlert className="w-4 h-4" strokeWidth={1.6} /> };
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: 'Notifications' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Notifications
              </h1>
              {unreadNotificationsCount > 0 && (
                <span className="text-xs font-medium px-3 py-0.5 rounded-full bg-accent text-ink border border-accent-border tabular-nums">
                  {unreadNotificationsCount} unread
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
              Account notifications from the Lumina backend.
            </p>
          </div>

          <button
            onClick={() => void handleMarkAllAsRead()}
            disabled={unreadNotificationsCount === 0}
            className="ref-btn-secondary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-2 w-max"
          >
            <CheckCheck className="w-4 h-4 text-success-dot" strokeWidth={1.6} />
            <span>Mark All Read</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-subtle border border-border-subtle">
          <button
            onClick={() => {
              setIsLoading(true);
              setUnreadOnly(false);
            }}
            className={`px-4 py-2 rounded-full text-xs transition-colors cursor-pointer ${
              !unreadOnly
                ? 'bg-ink text-text-inverse font-medium'
                : 'text-text-muted hover:text-ink font-normal'
            }`}
          >
            All Notifications
          </button>
          <button
            onClick={() => {
              setIsLoading(true);
              setUnreadOnly(true);
            }}
            className={`px-4 py-2 rounded-full text-xs transition-colors cursor-pointer ${
              unreadOnly
                ? 'bg-ink text-text-inverse font-medium'
                : 'text-text-muted hover:text-ink font-normal'
            }`}
          >
            Unread Only
          </button>
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <LoadingSkeleton type="table" rows={5} />
        ) : errorMessage ? (
          <EmptyState
            variant="error"
            title="Could not load notifications"
            description={errorMessage}
            actionText="Retry"
            onAction={() => void loadNotifications()}
          />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications"
            description={unreadOnly ? 'You have no unread notifications.' : 'No notifications found.'}
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => {
              const iconCfg = getTypeIcon(n.type);
              const isUnread = !n.readAt;
              return (
                <div
                  key={n.id}
                  className={`p-5 rounded-[20px] border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isUnread
                      ? 'bg-surface border-border-strong shadow-[var(--shadow-card)]'
                      : 'bg-surface/85 border-border-subtle'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${iconCfg.bg}`}>
                      {iconCfg.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium text-ink">{n.title}</h3>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-ink" />
                        )}
                      </div>
                      <p className="text-xs text-text-muted font-normal mt-0.5 leading-relaxed">
                        {n.body}
                      </p>
                      <div className="flex items-center gap-2.5 text-[11px] text-text-muted font-normal mt-1.5 flex-wrap">
                        <span>{n.type}</span>
                        <span>•</span>
                        <span>{n.day} • {n.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {isUnread && (
                      <button
                        onClick={() => void handleMarkAsRead(n.id)}
                        className="ref-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>Mark Read</span>
                      </button>
                    )}

                    <button
                      onClick={() => setNotifToDelete(n)}
                      className="p-2 rounded-full bg-danger-light hover:bg-danger-text text-danger-text hover:text-text-inverse border border-danger-border transition-colors cursor-pointer"
                      title="Delete notification"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <div className="pt-2 flex justify-center">
                <button
                  onClick={() => void handleLoadMore()}
                  disabled={isLoadingMore}
                  className="ref-btn-secondary px-5 py-2.5 text-xs"
                >
                  {isLoadingMore ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={Boolean(notifToDelete)}
        onClose={() => setNotifToDelete(null)}
        onConfirm={() => void handleDeleteConfirm()}
        title="Delete notification?"
        message={`Remove "${notifToDelete?.title}" from your notifications list?`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </AdminLayout>
  );
}
