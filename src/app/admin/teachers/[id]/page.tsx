'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  GraduationCap,
  Star,
  Calendar,
  Clock,
  Mail,
  Phone,
  Award,
  CheckCircle2,
  BookOpen,
  MessageSquare,
  ShieldCheck,
  Video,
  ArrowLeft
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { teachersService } from '@/lib/api/apiClient';
import { Teacher } from '@/types';
import { mockSessions } from '@/lib/mock-data/mockData';

export default function TeacherProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();

  const teacherId = params?.id as string;
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const data = await teachersService.getById(teacherId);
        if (!data) {
          const all = await teachersService.getAll();
          setTeacher(all[0] || null);
        } else {
          setTeacher(data);
        }
      } catch {
        showToast({ type: 'error', title: 'Failed to load teacher profile' });
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [teacherId, showToast]);

  if (isLoading) {
    return (
      <AdminLayout>
        <LoadingSkeleton type="profile" />
      </AdminLayout>
    );
  }

  if (!teacher) {
    return (
      <AdminLayout>
        <EmptyState
          title="Teacher Not Found"
          description="The requested faculty profile could not be located."
          actionText="Back to Teachers"
          onAction={() => router.push('/admin/teachers')}
        />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Teachers', href: '/admin/teachers' },
            { label: teacher.name },
          ]}
        />

        {/* Hero Card */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-5">
              <UserAvatar name={teacher.name} src={teacher.avatar} size="xl" />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
                    {teacher.name}
                  </h1>
                  <StatusBadge status={teacher.status} size="sm" />
                </div>
                <p className="text-sm font-bold text-[#1CB0F6]">
                  {teacher.specialization}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-500 font-medium pt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> {teacher.email}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> {teacher.phone}
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    Joined {teacher.joinedDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="bg-amber-50 border-2 border-amber-200 border-b-4 border-b-[#D9A300] px-4 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFC800] text-slate-900 flex items-center justify-center">
                  <Star className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <div className="text-xl font-black text-amber-950">{teacher.rating} / 5.0</div>
                  <div className="text-[11px] font-bold text-amber-700">Overall Rating</div>
                </div>
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-200 border-b-4 border-b-[#46A302] px-4 py-3 rounded-2xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#58CC02] text-white flex items-center justify-center">
                  <Video className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-emerald-950">{teacher.totalSessions}</div>
                  <div className="text-[11px] font-bold text-emerald-700">Sessions Completed</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bio and Qualifications */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Professional Background</h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed">
                {teacher.bio}
              </p>

              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider pt-2">
                Verified Clinical & Educational Credentials
              </h4>
              <div className="space-y-2">
                {teacher.qualifications.map((qual, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs font-bold text-emerald-900">
                    <ShieldCheck className="w-4 h-4 text-[#58CC02] shrink-0" />
                    <span>{qual}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Sessions */}
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Recent Instructional Session Logs</h3>
              <div className="space-y-3">
                {mockSessions.map((s) => (
                  <div key={s.id} className="p-4 rounded-2xl border-2 border-slate-100 bg-slate-50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-[#3C3C3C]">
                        Session with {s.studentName} ({s.subject})
                      </span>
                      <span className="text-xs font-bold text-slate-400">{s.dateTime}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-medium italic">&ldquo;{s.teacherFeedback}&rdquo;</p>
                    <div className="text-[11px] font-bold text-[#1CB0F6]">Next Steps: {s.nextSteps}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar: Availability & Subjects */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#1CB0F6]" />
                <h3 className="text-base font-extrabold text-[#3C3C3C]">Session Availability</h3>
              </div>
              <p className="text-xs text-slate-600 font-semibold p-3 bg-sky-50 rounded-xl border border-sky-100">
                {teacher.availability}
              </p>

              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider pt-2">
                Instructional Domains
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {teacher.subjects.map((sub) => (
                  <span
                    key={sub}
                    className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
