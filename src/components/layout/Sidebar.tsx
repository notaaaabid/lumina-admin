'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Users,
  GraduationCap,
  FileCheck2,
  ClipboardCheck,
  BookOpen,
  Calendar,
  Clock,
  Bell,
  Settings,
  ChevronRight,
  Sparkles,
  LogOut,
  Building2
} from 'lucide-react';
import { useClerk, useUser } from '@clerk/nextjs';
import { UserAvatar } from '@/components/ui/UserAvatar';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  count?: number;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
  pendingApplicationsCount?: number;
  submittedAssignmentsCount?: number;
  unreadNotificationsCount?: number;
}

export function Sidebar({
  isMobileOpen = false,
  onMobileClose,
  pendingApplicationsCount = 0,
  submittedAssignmentsCount = 0,
  unreadNotificationsCount = 0,
}: SidebarProps) {
  const pathname = usePathname();
  const { signOut } = useClerk();
  const { user } = useUser();

  const navigationGroups: NavGroup[] = [
    {
      items: [
        { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutGrid },
      ],
    },
    {
      title: 'People',
      items: [
        { label: 'Students', href: '/admin/students', icon: Users },
        { label: 'Teachers', href: '/admin/teachers', icon: GraduationCap },
        {
          label: 'Applications',
          href: '/admin/teacher-applications',
          icon: FileCheck2,
          count: pendingApplicationsCount > 0 ? pendingApplicationsCount : undefined,
        },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { label: 'Questions', href: '/admin/questions', icon: BookOpen },
        { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
        { label: 'Sessions', href: '/admin/sessions', icon: Clock },
        {
          label: 'Assignments',
          href: '/admin/assignments',
          icon: ClipboardCheck,
          count: submittedAssignmentsCount > 0 ? submittedAssignmentsCount : undefined,
        },
        {
          label: 'Notifications',
          href: '/admin/notifications',
          icon: Bell,
          count: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
        },
        { label: 'Settings', href: '/admin/settings', icon: Settings },
      ],
    },
  ];

  const handleNavClick = () => {
    if (onMobileClose) {
      onMobileClose();
    }
  };

  const reviewQueueCount = pendingApplicationsCount + submittedAssignmentsCount;
  const displayName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.primaryEmailAddress?.emailAddress ||
    'Administrator';

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 bg-ink/25 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 lg:top-3.5 left-0 z-40 h-screen lg:h-[calc(100vh-3.5rem)] w-64 bg-surface border-r lg:border border-border-subtle lg:rounded-[24px] shadow-[var(--shadow-card)] flex flex-col shrink-0 transition-transform duration-200 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center shrink-0">
          <Link
            href="/admin/dashboard"
            onClick={handleNavClick}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="w-8 h-8 rounded-full bg-ink text-text-inverse flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 17V7h3v7.5h6V17H8Z" fill="currentColor" />
                <circle cx="16.5" cy="8.5" r="2" fill="var(--color-accent)" />
              </svg>
            </span>

            <span className="text-base font-semibold text-ink tracking-tight truncate">
              Lumina Admin
            </span>
          </Link>
        </div>

        {/* Workspace Selector Context Card (matches reference top card) */}
        <div className="px-3 pb-3">
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-surface-subtle border border-divider">
            <div className="w-8 h-8 rounded-xl bg-surface border border-border-subtle flex items-center justify-center text-ink shrink-0">
              <Building2 className="w-4 h-4" strokeWidth={1.6} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-ink truncate">Lumina Platform</p>
              <p className="text-[11px] font-normal text-text-muted truncate">Admin workspace</p>
            </div>
          </div>
        </div>

        {/* Scrollable Navigation Groups */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-1 space-y-5">
          {navigationGroups.map((group, groupIdx) => (
            <div key={group.title || groupIdx} className="space-y-1">
              {group.title && (
                <h4 className="px-3 text-[11px] font-normal text-text-muted mb-1.5">
                  {group.title}
                </h4>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavClick}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm transition-colors duration-150 relative ${
                      isActive
                        ? 'bg-ink text-text-inverse font-medium'
                        : 'text-text-muted hover:text-ink hover:bg-surface-subtle font-normal'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-text-inverse' : 'text-text-muted'
                      }`}
                      strokeWidth={1.75}
                    />

                    <span className="flex-1 truncate">{item.label}</span>

                    {item.count !== undefined && (
                      <span
                        className={`text-xs font-normal tabular-nums shrink-0 ${
                          isActive ? 'text-text-inverse/80' : 'text-text-muted'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Accent Card (matches reference citron bottom card) */}
        <div className="px-3 pt-2 pb-2">
          <div className="rounded-[18px] bg-accent border border-accent-border p-3 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-ink text-text-inverse flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink truncate">Review Queue</p>
                <p className="text-[11px] font-normal text-ink/80 truncate">
                  Live backend sync
                </p>
              </div>
            </div>
            <Link
              href={submittedAssignmentsCount > 0 ? '/admin/assignments' : '/admin/teacher-applications'}
              onClick={handleNavClick}
              className="flex items-center justify-between px-3 py-1.5 rounded-full bg-surface text-ink text-xs font-medium hover:bg-surface-subtle transition-colors"
            >
              <span>
                {reviewQueueCount > 0
                  ? `${reviewQueueCount} need your review`
                  : 'All queues clear'}
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Footer User Row */}
        <div className="p-3 border-t border-divider shrink-0">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/admin/settings"
              onClick={handleNavClick}
              className="flex items-center gap-2.5 min-w-0 flex-1 rounded-full hover:bg-surface-subtle p-1 transition-colors"
            >
              <UserAvatar name={displayName} src={user?.imageUrl} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink truncate">{displayName}</p>
                <p className="text-[11px] font-normal text-text-muted truncate">Administrator</p>
              </div>
            </Link>
            <button
              onClick={() => void signOut({ redirectUrl: '/admin/login' })}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-2 text-text-muted hover:text-danger-text hover:bg-danger-light rounded-full transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
