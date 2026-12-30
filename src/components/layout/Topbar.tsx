'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Menu,
  Bell,
  ChevronDown,
  Shield,
  LogOut
} from 'lucide-react';
import { useClerk, useUser } from '@clerk/nextjs';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useAdminApi } from '@/lib/api/apiClient';
import type { NotificationItem } from '@/types';

interface TopbarProps {
  onMobileMenuToggle: () => void;
  unreadNotificationsCount?: number;
}

export function Topbar({ onMobileMenuToggle, unreadNotificationsCount = 0 }: TopbarProps) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const api = useAdminApi();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState<NotificationItem[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifDropdown = useCallback(async () => {
    const next = !isNotifOpen;
    setIsNotifOpen(next);
    if (next) {
      setLoadingNotifs(true);
      try {
        const res = await api.getNotifications({ limit: 4 });
        setRecentNotifs(res.items);
      } catch {
        setRecentNotifs([]);
      } finally {
        setLoadingNotifs(false);
      }
    }
  }, [api, isNotifOpen]);

  const displayName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.primaryEmailAddress?.emailAddress ||
    'Administrator';
  const emailAddress = user?.primaryEmailAddress?.emailAddress || '';

  return (
    <header className="h-16 px-4 sm:px-6 lg:px-4 flex items-center justify-between gap-4 sticky top-0 z-30 bg-app-bg/95 backdrop-blur-xs">
      {/* Left side: Mobile menu toggle & calm workspace pill */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2.5 text-text-muted hover:text-ink bg-surface border border-border-subtle rounded-full transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>

        <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle">
          <span className="w-2 h-2 rounded-full bg-success-dot" />
          <span className="text-xs font-medium text-ink">Lumina Admin</span>
        </div>
      </div>

      {/* Right side: Notifications & Profile Pill */}
      <div className="flex items-center gap-2.5">
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => void toggleNotifDropdown()}
            className="w-10 h-10 rounded-full border border-border-subtle hover:border-border-strong bg-surface flex items-center justify-center text-ink relative transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-accent border border-accent-border text-ink text-[10px] font-medium rounded-full flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-surface rounded-[20px] border border-border-subtle shadow-[var(--shadow-elevated)] overflow-hidden z-50">
              <div className="p-4 bg-surface-subtle border-b border-divider flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm text-ink">Notifications</h4>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-accent text-ink">
                    {unreadNotificationsCount} unread
                  </span>
                </div>
                <Link
                  href="/admin/notifications"
                  onClick={() => setIsNotifOpen(false)}
                  className="text-xs font-medium text-ink hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="divide-y divide-divider max-h-80 overflow-y-auto">
                {loadingNotifs ? (
                  <div className="p-5 text-xs text-text-muted text-center font-normal">
                    Loading notifications...
                  </div>
                ) : recentNotifs.length === 0 ? (
                  <div className="p-5 text-xs text-text-muted text-center font-normal">
                    No notifications yet.
                  </div>
                ) : (
                  recentNotifs.map((notif) => (
                    <Link
                      key={notif.id}
                      href="/admin/notifications"
                      onClick={() => setIsNotifOpen(false)}
                      className={`p-3.5 flex gap-3 hover:bg-app-bg transition-colors ${
                        !notif.readAt ? 'bg-accent-soft/60' : ''
                      }`}
                    >
                      <div
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          !notif.readAt ? 'bg-ink' : 'bg-border-strong'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-ink truncate">{notif.title}</p>
                        <p className="text-xs font-normal text-text-muted line-clamp-2 mt-0.5">{notif.body}</p>
                        <span className="text-[11px] font-normal text-text-muted mt-1 block">
                          {notif.day} • {notif.createdAt}
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Pill */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2.5 p-1 pr-3 rounded-full bg-surface border border-border-subtle hover:border-border-strong transition-colors cursor-pointer"
            aria-expanded={isProfileOpen}
          >
            <UserAvatar
              name={displayName}
              src={user?.imageUrl}
              size="sm"
              showOnlineStatus
              isOnline
            />
            <span className="hidden md:inline text-xs font-medium text-ink max-w-[140px] truncate">
              {displayName}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden md:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2.5 w-64 bg-surface rounded-[20px] border border-border-subtle shadow-[var(--shadow-elevated)] py-2 z-50">
              <div className="px-4 py-3 border-b border-divider">
                <p className="text-[11px] text-text-muted font-normal">Signed in as</p>
                <p className="text-sm font-medium text-ink truncate mt-0.5">{displayName}</p>
                {emailAddress && (
                  <p className="text-xs font-normal text-text-muted truncate">{emailAddress}</p>
                )}
                <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-success-light text-success-text border border-success-border">
                  <span className="w-1.5 h-1.5 rounded-full bg-success-dot" />
                  <span>Role: ADMIN</span>
                </div>
              </div>

              <div className="py-1.5">
                <Link
                  href="/admin/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-normal text-ink hover:bg-surface-subtle transition-colors"
                >
                  <Shield className="w-4 h-4 text-text-muted" strokeWidth={1.6} />
                  Admin Account Settings
                </Link>
              </div>

              <div className="pt-1 border-t border-divider">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    void signOut({ redirectUrl: '/admin/login' });
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-danger-text hover:bg-danger-light transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.6} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
