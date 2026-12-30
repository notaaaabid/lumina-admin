'use client';

import React from 'react';
import { useClerk, useUser } from '@clerk/nextjs';
import { ShieldAlert, Lock, LogOut } from 'lucide-react';

export default function PermissionDeniedPage() {
  const { signOut } = useClerk();
  const { user } = useUser();

  const email = user?.primaryEmailAddress?.emailAddress;

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center text-center px-4 py-12">
      <div className="ref-card-lg max-w-md w-full p-8 flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-danger-light text-danger-text flex items-center justify-center mb-5 border border-danger-border">
          <ShieldAlert className="w-7 h-7" strokeWidth={1.6} />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-danger-light border border-danger-border text-danger-text text-xs font-medium mb-3">
          <Lock className="w-3.5 h-3.5" strokeWidth={1.6} /> 403 Forbidden Access
        </span>

        <h1 className="text-2xl sm:text-3xl font-medium text-ink tracking-tight">
          Permission Denied
        </h1>

        <p className="text-text-muted mt-3 text-sm font-normal leading-relaxed">
          Only accounts whose Clerk public metadata role is <code className="font-medium text-ink">ADMIN</code> may access the Lumina Admin portal.
        </p>

        {email && (
          <p className="mt-4 text-xs font-normal text-text-muted bg-surface-subtle px-4 py-2 rounded-full border border-divider">
            Signed in as <span className="text-ink font-medium">{email}</span>
          </p>
        )}

        <div className="mt-7 w-full">
          <button
            onClick={() => void signOut({ redirectUrl: '/admin/login' })}
            className="w-full ref-btn-primary px-6 py-3 text-sm flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.6} />
            <span>Sign Out &amp; Switch Account</span>
          </button>
        </div>
      </div>
    </div>
  );
}
