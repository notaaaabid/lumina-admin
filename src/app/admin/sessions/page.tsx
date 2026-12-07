'use client';

import React, { useState, useEffect } from 'react';
import { 
  Video, 
  Search, 
  Star, 
  Clock, 
  MessageSquare, 
  FileText, 
  Calendar,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { sessionsService } from '@/lib/api/apiClient';
import { Session } from '@/types';

export default function SessionsPage() {
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await sessionsService.getSessions();
      setSessions(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load sessions' });
    }
  };

  const filteredSessions = sessions.filter((s) =>
    s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Sessions' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Instructional Session Logs
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Completed and in-progress learning sessions, clinical feedback, and engagement scores.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex items-center gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search session logs by student, teacher, or notes..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
            />
          </div>
        </div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filteredSessions.length === 0 ? (
            <EmptyState
              variant="search"
              title="No session records found"
              description="Try adjusting your search keywords."
            />
          ) : (
            filteredSessions.map((ses) => (
              <div
                key={ses.id}
                className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4 hover:border-emerald-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center -space-x-2">
                      <UserAvatar name={ses.studentName} src={ses.studentAvatar} size="md" />
                      <UserAvatar name={ses.teacherName} src={ses.teacherAvatar} size="md" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#3C3C3C]">
                        {ses.studentName} <span className="text-slate-400 font-normal">with</span> {ses.teacherName}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <span>{ses.subject}</span>
                        <span>•</span>
                        <span>{ses.dateTime} ({ses.durationMinutes} mins)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 text-xs font-black text-amber-900">
                      <Star className="w-3.5 h-3.5 fill-[#FFC800] text-[#FFC800]" />
                      <span>{ses.studentEngagementScore} / 5 Engagement</span>
                    </div>
                    <StatusBadge status={ses.sessionStatus} size="sm" />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-[#1CB0F6] shrink-0 mt-0.5" />
                    <p className="text-slate-700 font-medium leading-relaxed italic">
                      &ldquo;{ses.teacherFeedback}&rdquo;
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between font-bold text-slate-500">
                    <span><strong>Pedagogical Next Steps:</strong> {ses.nextSteps}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
