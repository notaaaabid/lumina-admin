'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Filter, 
  Sparkles, 
  Award, 
  MessageSquare, 
  Calendar, 
  ShieldAlert,
  ArrowRight,
  Send
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { notificationsService } from '@/lib/api/apiClient';
import { NotificationItem, NotificationCategory } from '@/types';

export default function NotificationsPage() {
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    loadNotifs();
  }, []);

  const loadNotifs = async () => {
    try {
      const data = await notificationsService.getAll();
      setNotifications(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load notifications' });
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await notificationsService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status: 'read' } : n))
    );
  };

  const handleMarkAllAsRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, status: 'read' })));
    showToast({
      type: 'success',
      title: 'All Marked as Read',
      message: 'All notifications have been updated to read status.',
    });
  };

  const getCategoryIcon = (cat: NotificationCategory) => {
    switch (cat) {
      case 'Teacher Approvals':
        return <Award className="w-4 h-4 text-[#FF9600]" />;
      case 'Session Reminders':
        return <Calendar className="w-4 h-4 text-[#1CB0F6]" />;
      case 'Feedback':
        return <MessageSquare className="w-4 h-4 text-[#CE82FF]" />;
      case 'Achievements':
        return <Sparkles className="w-4 h-4 text-[#58CC02]" />;
      case 'System Notifications':
      default:
        return <ShieldAlert className="w-4 h-4 text-slate-500" />;
    }
  };

  const filteredNotifs = notifications.filter((n) => {
    const matchesCat = selectedCategory === 'all' || n.category === selectedCategory;
    const matchesStat = statusFilter === 'all' || n.status === statusFilter;
    return matchesCat && matchesStat;
  });

  const unreadCount = notifications.filter((n) => n.status === 'unread').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Notifications' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
                System Notifications
              </h1>
              {unreadCount > 0 && (
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-[#1CB0F6] text-white">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Live operational alerts, teacher approvals, clinical feedback, and student achievement milestones.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllAsRead}
              className="btn-tactile-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#58CC02]" />
              <span>Mark All Read</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500">Categories:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="all">All Categories</option>
              <option value="Teacher Approvals">Teacher Approvals</option>
              <option value="Session Reminders">Session Reminders</option>
              <option value="Feedback">Feedback & Reviews</option>
              <option value="Achievements">Learner Achievements</option>
              <option value="System Notifications">System & Security</option>
            </select>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-bold text-slate-500">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
            </select>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifs.length === 0 ? (
            <EmptyState
              title="No notifications"
              description="No alerts match the selected category or read status."
            />
          ) : (
            filteredNotifs.map((n) => (
              <div
                key={n.id}
                className={`p-4 sm:p-5 rounded-3xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.status === 'unread'
                    ? 'bg-white border-[#1CB0F6]/40 border-b-4 border-b-[#1CB0F6] shadow-sm'
                    : 'bg-white/80 border-slate-200 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    {getCategoryIcon(n.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-extrabold text-[#3C3C3C]">{n.title}</h4>
                      {n.status === 'unread' && (
                        <span className="w-2 h-2 rounded-full bg-[#1CB0F6]" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 font-medium mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 font-bold mt-1.5">
                      <span>{n.category}</span>
                      <span>•</span>
                      <span>Recipient: {n.recipientRole}</span>
                      <span>•</span>
                      <span>{n.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {n.actionUrl && (
                    <Link
                      href={n.actionUrl}
                      onClick={() => handleMarkAsRead(n.id)}
                      className="btn-tactile-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1"
                    >
                      <span>Take Action</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}

                  {n.status === 'unread' && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="p-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 transition-colors"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
