'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';

export default function PermissionDeniedPage() {
  return (
    <AdminLayout>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-20 h-20 rounded-3xl bg-rose-100 text-[#FF4B4B] flex items-center justify-center mb-6 border-2 border-rose-200 shadow-sm animate-bounce">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black uppercase tracking-wider mb-3">
          <Lock className="w-3.5 h-3.5" /> 403 Forbidden Access
        </span>

        <h1 className="text-3xl sm:text-4xl font-black text-[#3C3C3C] tracking-tight">
          Permission Denied
        </h1>

        <p className="text-slate-500 max-w-md mt-3 text-sm font-medium leading-relaxed">
          Your current administrator role does not possess the clinical clearance or authorization privileges required to view or modify this resource.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/admin/dashboard"
            className="btn-tactile-green px-6 py-3 rounded-2xl text-sm font-extrabold flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Dashboard
          </Link>
          <Link
            href="/admin/settings"
            className="btn-tactile-white px-6 py-3 rounded-2xl text-sm font-extrabold"
          >
            Review Roles & Security
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}
