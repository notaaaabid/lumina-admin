'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  Filter, 
  TrendingUp, 
  FileSpreadsheet, 
  Users, 
  Award, 
  Sparkles, 
  CheckCircle2,
  Clock
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatCard } from '@/components/ui/StatCard';
import { useToast } from '@/context/ToastContext';
import { 
  mockPlatformActivityData, 
  mockSubjectPerformance, 
  mockStudentProgressDistribution,
  mockDashboardMetrics
} from '@/lib/mock-data/mockData';

export default function ReportsPage() {
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);

  // Filters
  const [reportCategory, setReportCategory] = useState('student_progress');
  const [dateRange, setDateRange] = useState('last_30_days');
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleExport = () => {
    showToast({
      type: 'success',
      title: 'Report Export Generated',
      message: `Exported ${reportCategory.replace('_', ' ').toUpperCase()} dataset for ${dateRange} to CSV format.`,
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Reports' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Reports & Clinical Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Aggregate pedagogical reports, subject benchmarks, session adherence, and exportable analytics.
            </p>
          </div>

          <button
            onClick={handleExport}
            className="btn-tactile-green px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-white p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-400 mb-1">
                Report Category
              </label>
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
              >
                <option value="student_progress">Student Progress & Mastery</option>
                <option value="subject_performance">Subject Domain Performance</option>
                <option value="activity_completion">Activity Completion Rates</option>
                <option value="assessment_results">Diagnostic Assessment Results</option>
                <option value="teacher_sessions">Teacher Sessions & Adherence</option>
                <option value="platform_usage">Overall Platform Telemetry</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-400 mb-1">
                Date Range
              </label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
              >
                <option value="today">Today</option>
                <option value="last_7_days">Last 7 Days</option>
                <option value="last_30_days">Last 30 Days (Current Month)</option>
                <option value="this_quarter">Q3 2026 Academic Quarter</option>
                <option value="year_to_date">Year to Date (2026)</option>
              </select>
            </div>

            {/* Subject Filter */}
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-400 mb-1">
                Subject Filter
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700"
              >
                <option value="all">All Subjects Included</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="General Knowledge">General Knowledge</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Avg Learning Accuracy"
            value="82.4%"
            change="+3.8% from last month"
            isPositive
            icon={TrendingUp}
            colorScheme="green"
          />
          <StatCard
            title="Session Completion"
            value="94.2%"
            change="Zero missed clinical sessions"
            isPositive
            icon={CheckCircle2}
            colorScheme="blue"
          />
          <StatCard
            title="Avg Micro-Session"
            value="14.6 min"
            subtitle="Optimal attention duration"
            icon={Clock}
            colorScheme="yellow"
          />
          <StatCard
            title="Total Activities Logged"
            value="14,890"
            change="+22.6% growth"
            isPositive
            icon={Award}
            colorScheme="teal"
          />
        </div>

        {/* Analytic Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Platform Telemetry Activity */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-[#3C3C3C]">Learner Engagement Trends</h3>
            <p className="text-xs text-slate-500 font-medium">Daily tasks completed vs active ASD students</p>
            <div className="h-72 w-full pt-2">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockPlatformActivityData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                    <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '1rem',
                        border: '2px solid #E2E8F0',
                        fontWeight: 'bold',
                      }}
                    />
                    <Area type="monotone" dataKey="activities" name="Tasks Logged" stroke="#58CC02" fill="#58CC02" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="activeStudents" name="Active Learners" stroke="#1CB0F6" fill="#1CB0F6" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>

          {/* Chart 2: Subject Domain Mastery Comparisons */}
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-[#3C3C3C]">Domain Score & Engagement Benchmarks</h3>
            <p className="text-xs text-slate-500 font-medium">Average student score vs completion rate by subject</p>
            <div className="h-72 w-full pt-2">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockSubjectPerformance}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F1F1" />
                    <XAxis dataKey="subject" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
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
                    <Bar dataKey="engagement" name="Engagement (%)" fill="#CE82FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full bg-slate-50 animate-pulse rounded-2xl" />
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
