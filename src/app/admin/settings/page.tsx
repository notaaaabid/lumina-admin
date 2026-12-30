'use client';

import React from 'react';
import { useClerk, useUser } from '@clerk/nextjs';
import { LogOut, ShieldCheck, Mail, User } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { UserAvatar } from '@/components/ui/UserAvatar';

export default function AdminSettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const displayName =
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    'Administrator';
  const email = user?.primaryEmailAddress?.emailAddress || '—';
  const role = String((user?.publicMetadata as { role?: unknown } | undefined)?.role || 'ADMIN');

  return (
    <AdminLayout>
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: 'Settings' }]} />

        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
            Administrator Account
          </h1>
          <p className="text-xs sm:text-sm text-text-muted font-normal mt-0.5">
            Authenticated via Clerk. Manage your active session below.
          </p>
        </div>

        <div className="ref-card-lg p-6 sm:p-8 max-w-2xl space-y-6">
          <div className="flex items-center gap-5 border-b border-divider pb-6">
            <UserAvatar name={displayName} src={user?.imageUrl} size="xl" />
            <div className="space-y-1.5">
              <h2 className="text-xl font-medium text-ink">{displayName}</h2>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-success-light text-success-text border border-success-border text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-success-dot" />
                <span>Role: {role}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="ref-card-inner p-4 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-normal text-text-muted">
                <User className="w-4 h-4" strokeWidth={1.6} /> Full Name
              </span>
              <span className="font-medium text-ink">{displayName}</span>
            </div>

            <div className="ref-card-inner p-4 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-normal text-text-muted">
                <Mail className="w-4 h-4" strokeWidth={1.6} /> Email
              </span>
              <span className="font-medium text-ink">{email}</span>
            </div>

            <div className="ref-card-inner p-4 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-normal text-text-muted">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.6} /> Clerk User ID
              </span>
              <span className="font-mono font-medium text-ink">{user?.id || '—'}</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => void signOut({ redirectUrl: '/admin/login' })}
              className="ref-btn-danger px-6 py-3 text-xs sm:text-sm flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.6} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
