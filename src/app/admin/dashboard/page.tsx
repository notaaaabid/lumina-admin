'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  UserCheck,
  Sparkles,
  CheckCircle2,
  Calendar,
  ArrowRight,
  TrendingUp,
  Clock,
  ChevronRight,
  Check,
  X,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useToast } from '@/context/ToastContext';
import {
  mockDashboardMetrics,
  mockPlatformActivityData,
  mockStudentProgressDistribution,
  mockSubjectPerformance,
  mockActivityCompletionData,
  mockStudents,
  mockTeachers,
  mockTeacherApplications,
  mockBookings
} from '@/lib/mock-data/mockData';
import { applicationsService } from '@/lib/api/apiClient';

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [pendingApps, setPendingApps] = useState(mockTeacherApplications.filter(a => a.status === 'pending'));

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleQuickApprove = async (appId: string, name: string) => {
    try {
      await applicationsService.approve(appId);
      setPendingApps((prev) => prev.filter((a) => a.id !== appId));
      showToast({
        type: 'success',
        title: 'Teacher Approved!',
        message: `${name} has been approved and notified for onboarding.`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Error',
        message: 'Could not approve application.',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header greeting */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-emerald-50 via-sky-50 to-white p-6 sm:p-8 rounded-3xl border-2 border-emerald-100 border-b-4 border-b-emerald-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-black tracking-wide mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#58CC02]" /> AutiLearn Ecosystem Live
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#3C3C3C] tracking-tight">
              Good morning, Admin 👋
            </h1>
            <p className="text-slate-600 font-medium text-sm sm:text-base mt-1">
              Here&apos;s what&apos;s happening across AutiLearn today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/reports"
              className="btn-tactile-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-500" />
              <span>Full Analytics</span>
            </Link>
            <Link
              href="/admin/activities"
              className="btn-tactile-green px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>New Activity</span>
            </Link>
          </div>
        </div>

        {/* 6 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Total Students"
            value={mockDashboardMetrics.totalStudents.value.toLocaleString()}
            change={mockDashboardMetrics.totalStudents.change}
            isPositive
            icon={Users}
            colorScheme="blue"
          />
          <StatCard
            title="Active Teachers"
            value={mockDashboardMetrics.activeTeachers.value}
            change={mockDashboardMetrics.activeTeachers.change}
            isPositive
            icon={GraduationCap}
            colorScheme="green"
          />
          <StatCard
            title="Pending Applications"
            value={pendingApps.length}
            change={`${pendingApps.length} awaiting review`}
            isNeutral
            icon={UserCheck}
            colorScheme="orange"
          />
          <StatCard
            title="Learning Activities"
            value={mockDashboardMetrics.learningActivities.value}
            change={mockDashboardMetrics.learningActivities.change}
            isPositive
            icon={Sparkles}
            colorScheme="yellow"
          />
          <StatCard
            title="Completed Activities"
            value={mockDashboardMetrics.completedActivities.value.toLocaleString()}
            change={mockDashboardMetrics.completedActivities.change}
            isPositive
            icon={CheckCircle2}
            colorScheme="teal"
          />
          <StatCard
            title="Upcoming Sessions"
            value={mockDashboardMetrics.upcomingSessions.value}
            change={mockDashboardMetrics.upcomingSessions.change}
            isNeutral
            icon={Calendar}
            colorScheme="purple"
          />
        </div>

        {/* Row 1 of Charts: Platform Activity & Student Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Platform Activity (Area Chart) */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Platform Activity</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Daily completed micro-activities and active learners
                </p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                Weekly View
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockPlatformActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="actColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#58CC02" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#58CC02" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="learnersColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1CB0F6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#1CB0F6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '2px solid #E2E8F0',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        fontWeight: 'bold',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="activities"
                      name="Activities Completed"
                      stroke="#46A302"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#actColor)"
                    />
                    <Area
                      type="monotone"
                      dataKey="activeStudents"
                      name="Active Students"
                      stroke="#1CB0F6"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#learnersColor)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          {/* Chart 2: Student Progress Distribution */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Student Progress</h3>
              <p className="text-xs text-slate-500 font-medium">Distribution across learning tiers</p>
            </div>

            <div className="h-72 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockStudentProgressDistribution} layout="vertical" margin={{ left: -10, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F1F1" />
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis
                      dataKey="range"
                      type="category"
                      width={110}
                      stroke="#64748B"
                      fontSize={11}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '2px solid #E2E8F0',
                        fontWeight: 'bold',
                      }}
                    />
                    <Bar dataKey="count" name="Students" radius={[0, 8, 8, 0]}>
                      {mockStudentProgressDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>
        </div>

        {/* Row 2 of Charts: Subject Performance, Activity Completion & Upcoming Sessions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 3: Subject Performance */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Subject Performance</h3>
                <p className="text-xs text-slate-500 font-medium">Average score & engagement by domain</p>
              </div>
            </div>

            <div className="h-64 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockSubjectPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                    <XAxis dataKey="subject" stroke="#94A3B8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '2px solid #E2E8F0',
                        fontWeight: 'bold',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                    <Bar dataKey="avgScore" name="Avg Score (%)" fill="#1CB0F6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="completionRate" name="Completion Rate (%)" fill="#58CC02" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          {/* Chart 4: Activity Completion */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Activity Completion</h3>
              <p className="text-xs text-slate-500 font-medium">Overall session completion ratio</p>
            </div>

            <div className="h-64 w-full flex items-center justify-center">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={mockActivityCompletionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {mockActivityCompletionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '2px solid #E2E8F0',
                        fontWeight: 'bold',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          {/* Chart 5 / Widget: Upcoming Sessions */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Upcoming Sessions</h3>
                <p className="text-xs text-slate-500 font-medium">Scheduled one-on-one sessions</p>
              </div>
              <Link
                href="/admin/bookings"
                className="text-xs font-bold text-[#1CB0F6] hover:underline"
              >
                Calendar
              </Link>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {mockBookings.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-2xl border-2 border-slate-100 hover:border-sky-200 bg-slate-50/60 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar name={b.studentName} src={b.studentAvatar} size="md" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-[#3C3C3C] truncate">{b.studentName}</h4>
                      <p className="text-[11px] text-slate-500 truncate">with {b.teacherName}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-bold text-slate-400">
                        <Clock className="w-3 h-3" />
                        <span>{b.date} • {b.time}</span>
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={b.status} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tables Section: Recent Students, Recent Teachers & Pending Approvals */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Table 1: Recent Students */}
          <div className="xl:col-span-2 bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">Recent Students</h3>
                <p className="text-xs text-slate-500 font-medium">Active learners on AutiLearn</p>
              </div>
              <Link
                href="/admin/students"
                className="btn-tactile-white px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span>View All ({mockStudents.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-100 text-slate-400 font-extrabold uppercase tracking-wider">
                    <th className="pb-3">Student</th>
                    <th className="pb-3">Age</th>
                    <th className="pb-3">Subjects</th>
                    <th className="pb-3">Progress</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mockStudents.slice(0, 4).map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={student.name} src={student.avatar} size="md" />
                          <div>
                            <span className="font-extrabold text-sm text-[#3C3C3C] block">{student.name}</span>
                            <span className="text-[11px] text-slate-400 font-medium">{student.learningLevel}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-700 font-bold">{student.age} yrs</td>
                      <td className="py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[140px]">
                          {student.subjects.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 w-32">
                        <ProgressBar progress={student.overallProgress} size="sm" showLabel />
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={student.status} size="sm" />
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/admin/students/${student.id}`}
                          className="btn-tactile-white px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 hover:border-[#1CB0F6]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Profile</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 2: Pending Approvals & Recent Teachers */}
          <div className="space-y-6">
            {/* Pending Approvals */}
            <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-[#3C3C3C]">Pending Approvals</h3>
                  <p className="text-xs text-slate-500 font-medium">New teacher applications</p>
                </div>
                <Link
                  href="/admin/teacher-applications"
                  className="text-xs font-bold text-[#1CB0F6] hover:underline"
                >
                  Review
                </Link>
              </div>

              <div className="space-y-3">
                {pendingApps.length > 0 ? (
                  pendingApps.slice(0, 2).map((app) => (
                    <div
                      key={app.id}
                      className="p-3.5 rounded-2xl border-2 border-amber-200/80 bg-amber-50/40 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={app.applicantName} src={app.avatar} size="sm" />
                          <div>
                            <h4 className="text-xs font-extrabold text-[#3C3C3C]">{app.applicantName}</h4>
                            <p className="text-[11px] text-slate-500 font-medium truncate max-w-[170px]">
                              {app.specialization}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 shrink-0">
                          {app.applicationDate}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-amber-200/60">
                        <div className="flex gap-1">
                          {app.subjects.map((sub) => (
                            <span key={sub} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                              {sub}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleQuickApprove(app.id, app.applicantName)}
                            className="btn-tactile-green px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-slate-400 font-bold">
                    All applications reviewed!
                  </div>
                )}
              </div>
            </div>

            {/* Recent Teachers */}
            <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-[#3C3C3C]">Verified Teachers</h3>
                  <p className="text-xs text-slate-500 font-medium">Active instructional staff</p>
                </div>
                <Link
                  href="/admin/teachers"
                  className="text-xs font-bold text-[#1CB0F6] hover:underline"
                >
                  All Teachers
                </Link>
              </div>

              <div className="divide-y divide-slate-100">
                {mockTeachers.slice(0, 3).map((teacher) => (
                  <div key={teacher.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={teacher.name} src={teacher.avatar} size="sm" />
                      <div className="min-w-0">
                        <span className="text-xs font-extrabold text-[#3C3C3C] block truncate">{teacher.name}</span>
                        <span className="text-[10px] text-slate-400 truncate block">{teacher.specialization}</span>
                      </div>
                    </div>
                    <StatusBadge status={teacher.status} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
