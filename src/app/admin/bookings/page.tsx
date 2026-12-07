'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  Calendar, 
  List, 
  Search, 
  Clock, 
  User, 
  MapPin, 
  Filter, 
  Video, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Eye
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { sessionsService } from '@/lib/api/apiClient';
import { Booking, BookingStatus } from '@/types';

export default function BookingsPage() {
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const data = await sessionsService.getBookings();
      setBookings(data);
    } catch {
      showToast({ type: 'error', title: 'Could not load bookings' });
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesSearch =
        b.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.subject.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  // Days for the realistic Calendar grid demo
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const calendarDays = [
    { day: 1, inMonth: true },
    { day: 2, inMonth: true },
    { day: 3, inMonth: true },
    { day: 4, inMonth: true, hasBooking: true, bookingText: 'Sara J. (Rescheduled)' },
    { day: 5, inMonth: true, hasBooking: true, bookingText: 'Noah T. (Completed)' },
    { day: 6, inMonth: true },
    { day: 7, inMonth: true, hasBooking: true, isToday: true, bookingText: 'Aisha R. @ 10:00 AM' },
    { day: 8, inMonth: true, hasBooking: true, bookingText: 'Arjun N. @ 11:00 AM' },
    { day: 9, inMonth: true },
    { day: 10, inMonth: true },
    { day: 11, inMonth: true },
    { day: 12, inMonth: true },
    { day: 13, inMonth: true },
    { day: 14, inMonth: true },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Bookings' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Session Bookings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              One-on-one virtual classroom and clinic appointments between students and certified teachers.
            </p>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2">
            <div className="bg-slate-200/80 p-1 rounded-2xl flex items-center gap-1 border border-slate-300">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-[#3C3C3C] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List View</span>
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-white text-[#3C3C3C] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Calendar View</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full sm:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student, teacher, or subject..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
            />
          </div>

          <div className="w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-48 px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
            >
              <option value="all">All Bookings</option>
              <option value="upcoming">Upcoming</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rescheduled">Rescheduled</option>
            </select>
          </div>
        </div>

        {/* Calendar View */}
        {viewMode === 'calendar' ? (
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">September 2026</h3>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"><ChevronLeft className="w-4 h-4" /></button>
                <button className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {daysOfWeek.map((d) => (
                <div key={d} className="text-center font-extrabold text-xs text-slate-400 py-1">
                  {d}
                </div>
              ))}

              {calendarDays.map((c, i) => (
                <div
                  key={i}
                  className={`min-h-[90px] p-2 rounded-2xl border-2 transition-colors flex flex-col justify-between ${
                    c.isToday
                      ? 'bg-sky-50 border-[#1CB0F6]'
                      : 'bg-slate-50/50 border-slate-200/80 hover:bg-white'
                  }`}
                >
                  <span className={`text-xs font-black ${c.isToday ? 'text-[#1CB0F6]' : 'text-slate-700'}`}>
                    {c.day}
                  </span>
                  {c.hasBooking && (
                    <div className="p-1.5 bg-[#58CC02] text-white rounded-xl text-[10px] font-extrabold shadow-xs line-clamp-2">
                      {c.bookingText}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm overflow-hidden">
            {filteredBookings.length === 0 ? (
              <EmptyState
                variant="search"
                title="No bookings found"
                description="Try another search query or status filter."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b-2 border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                      <th className="py-3.5 px-5">Student</th>
                      <th className="py-3.5 px-3">Teacher</th>
                      <th className="py-3.5 px-3">Subject</th>
                      <th className="py-3.5 px-3">Date & Time</th>
                      <th className="py-3.5 px-3">Duration</th>
                      <th className="py-3.5 px-3">Location</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 px-5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Student */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={b.studentName} src={b.studentAvatar} size="sm" />
                            <span className="font-extrabold text-sm text-[#3C3C3C]">{b.studentName}</span>
                          </div>
                        </td>

                        {/* Teacher */}
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={b.teacherName} src={b.teacherAvatar} size="sm" />
                            <span className="font-extrabold text-slate-700">{b.teacherName}</span>
                          </div>
                        </td>

                        {/* Subject */}
                        <td className="py-4 px-3">
                          <span className="font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {b.subject}
                          </span>
                        </td>

                        {/* Date & Time */}
                        <td className="py-4 px-3">
                          <span className="font-bold text-slate-800 block">{b.date}</span>
                          <span className="text-[11px] text-slate-400 font-semibold">{b.time}</span>
                        </td>

                        {/* Duration */}
                        <td className="py-4 px-3 font-bold text-slate-600">
                          {b.durationMinutes} mins
                        </td>

                        {/* Location */}
                        <td className="py-4 px-3 text-slate-500 font-medium">
                          <span className="flex items-center gap-1">
                            <Video className="w-3.5 h-3.5 text-[#1CB0F6]" />
                            {b.location}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-3">
                          <StatusBadge status={b.status} size="sm" />
                        </td>

                        {/* Details */}
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => {
                              showToast({
                                type: 'info',
                                title: `Booking Details: ${b.studentName}`,
                                message: b.notes || 'No clinical notes attached.',
                              });
                            }}
                            className="btn-tactile-white px-2.5 py-1.5 rounded-xl text-xs font-bold"
                          >
                            Notes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
