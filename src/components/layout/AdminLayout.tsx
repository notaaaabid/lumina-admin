'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { useAdminApi } from '@/lib/api/apiClient';

interface AdminCountsContextValue {
  pendingApplicationsCount: number;
  submittedAssignmentsCount: number;
  unreadNotificationsCount: number;
  refreshCounts: () => Promise<void>;
}

const AdminCountsContext = createContext<AdminCountsContextValue>({
  pendingApplicationsCount: 0,
  submittedAssignmentsCount: 0,
  unreadNotificationsCount: 0,
  refreshCounts: async () => {},
});

export function useAdminCounts() {
  return useContext(AdminCountsContext);
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const api = useAdminApi();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [pendingApplicationsCount, setPendingApplicationsCount] = useState(0);
  const [submittedAssignmentsCount, setSubmittedAssignmentsCount] = useState(0);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const role = (user?.publicMetadata as { role?: unknown } | undefined)?.role;
  const isAdmin = isLoaded && isSignedIn && role === 'ADMIN';

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace('/admin/login');
      return;
    }
    if (role !== 'ADMIN') {
      router.replace('/admin/permission-denied');
    }
  }, [isLoaded, isSignedIn, role, router]);

  const refreshCounts = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [statsRes, unreadRes] = await Promise.all([
        api.getStats(),
        api.getUnreadNotificationCount(),
      ]);
      setPendingApplicationsCount(statsRes.pendingApplicationsCount);
      setSubmittedAssignmentsCount(statsRes.submittedAssignmentsCount);
      setUnreadNotificationsCount(unreadRes.unreadCount);
    } catch {
      // Page-level views handle surfacing errors cleanly
    }
  }, [api, isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const [statsRes, unreadRes] = await Promise.all([
          api.getStats(),
          api.getUnreadNotificationCount(),
        ]);
        if (!cancelled) {
          setPendingApplicationsCount(statsRes.pendingApplicationsCount);
          setSubmittedAssignmentsCount(statsRes.submittedAssignmentsCount);
          setUnreadNotificationsCount(unreadRes.unreadCount);
        }
      } catch {
        // Ignore background badge errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api, isAdmin]);

  if (!isLoaded || !isSignedIn || role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
        <div className="max-w-3xl w-full">
          <LoadingSkeleton type="cards" />
        </div>
      </div>
    );
  }

  return (
    <AdminCountsContext.Provider
      value={{
        pendingApplicationsCount,
        submittedAssignmentsCount,
        unreadNotificationsCount,
        refreshCounts,
      }}
    >
      <div className="min-h-screen bg-canvas text-ink flex flex-col lg:p-3.5 font-sans">
        <OfflineBanner />

        <div className="flex-1 flex bg-app-bg lg:rounded-[28px] lg:border lg:border-border-subtle lg:p-3.5 gap-4 min-w-0">
          <Sidebar
            isMobileOpen={isMobileOpen}
            onMobileClose={() => setIsMobileOpen(false)}
            pendingApplicationsCount={pendingApplicationsCount}
            submittedAssignmentsCount={submittedAssignmentsCount}
            unreadNotificationsCount={unreadNotificationsCount}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <Topbar
              onMobileMenuToggle={() => setIsMobileOpen(!isMobileOpen)}
              unreadNotificationsCount={unreadNotificationsCount}
            />

            <main className="flex-1 px-4 pb-6 pt-2 sm:px-6 lg:px-4 max-w-[1360px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      </div>
    </AdminCountsContext.Provider>
  );
}
