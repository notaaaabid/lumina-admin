'use client';

import React from 'react';
import { SignIn } from '@clerk/nextjs';
import { ShieldAlert } from 'lucide-react';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md text-center space-y-2.5 mb-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border-subtle text-text-muted text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-ink" />
          <span>Educational Control Center</span>
        </div>
        <div className="flex items-center justify-center gap-3 pt-1">
          <span className="w-10 h-10 rounded-full bg-ink text-text-inverse flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M8 17V7h3v7.5h6V17H8Z" fill="currentColor" />
              <circle cx="16.5" cy="8.5" r="2" fill="var(--color-accent)" />
            </svg>
          </span>
          <h1 className="text-3xl font-medium text-ink tracking-tight">
            Lumina Admin
          </h1>
        </div>
        <p className="text-sm font-normal text-text-muted">
          Calm, accessible oversight for Lumina learning.
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col items-center space-y-4">
        <SignIn
          path="/admin/login"
          routing="path"
          fallbackRedirectUrl="/admin/dashboard"
          appearance={{
            elements: {
              rootBox: 'w-full font-sans',
              card: 'bg-surface border border-border-subtle rounded-[24px] shadow-[var(--shadow-card)] w-full font-sans',
              headerTitle: 'text-ink font-medium font-sans',
              headerSubtitle: 'text-text-muted font-normal font-sans',
              formButtonPrimary:
                'bg-ink hover:bg-ink-soft text-text-inverse rounded-full font-medium shadow-none font-sans',
              formFieldInput:
                'bg-surface border border-border-subtle rounded-[12px] text-ink font-normal focus:border-ink font-sans',
              formFieldLabel: 'text-xs font-normal text-text-muted font-sans',
              socialButtonsBlockButton:
                'bg-surface border border-border-subtle rounded-full text-ink hover:bg-surface-subtle font-medium font-sans',
              footerAction: 'hidden',
              footer: 'hidden',
            },
          }}
        />

        <div className="w-full p-3.5 bg-warning-light rounded-[16px] border border-warning-border text-center">
          <p className="text-xs font-normal text-warning-text leading-snug">
            <ShieldAlert className="w-3.5 h-3.5 inline mr-1.5" strokeWidth={1.6} />
            <span className="font-medium">Restricted Access:</span> Sign-up is disabled. Only administrators with the <code className="font-medium text-ink">ADMIN</code> role may enter.
          </p>
        </div>
      </div>
    </div>
  );
}
