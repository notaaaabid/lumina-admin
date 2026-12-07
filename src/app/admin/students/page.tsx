'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  Users, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Ban, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight,
  MoreVertical,
  Plus,
  ArrowUpDown,
  Download
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useToast } from '@/context/ToastContext';
import { studentsService } from '@/lib/api/apiClient';
import { Student, StudentStatus, SubjectType } from '@/types';

export default function StudentsPage() {
  const { showToast } = useToast();
  
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [progressFilter, setProgressFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'age'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Deletion Modal State
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const data = await studentsService.getAll();
      setStudents(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load students' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusToggle = async (student: Student) => {
    const nextStatus: StudentStatus = student.status === 'active' ? 'inactive' : 'active';
    try {
      await studentsService.updateStatus(student.id, nextStatus);
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, status: nextStatus } : s))
      );
      showToast({
        type: 'success',
        title: `Student ${nextStatus === 'active' ? 'Reactivated' : 'Disabled'}`,
        message: `${student.name}'s status has been updated to ${nextStatus}.`,
      });
    } catch {
      showToast({ type: 'error', title: 'Error updating status' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    try {
      await studentsService.delete(studentToDelete.id);
      setStudents((prev) => prev.filter((s) => s.id !== studentToDelete.id));
      showToast({
        type: 'success',
        title: 'Student Account Deleted',
        message: `${studentToDelete.name}'s account and records were permanently removed.`,
      });
      setStudentToDelete(null);
    } catch {
      showToast({ type: 'error', title: 'Failed to delete student account' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtered and Sorted Students
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        const matchesSearch =
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.learningLevel.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.guardianName.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
        const matchesSubject =
          subjectFilter === 'all' || s.subjects.includes(subjectFilter as SubjectType);

        let matchesProgress = true;
        if (progressFilter === 'low') matchesProgress = s.overallProgress < 50;
        else if (progressFilter === 'mid') matchesProgress = s.overallProgress >= 50 && s.overallProgress <= 75;
        else if (progressFilter === 'high') matchesProgress = s.overallProgress > 75;

        return matchesSearch && matchesStatus && matchesSubject && matchesProgress;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
        else if (sortBy === 'progress') comparison = a.overallProgress - b.overallProgress;
        else if (sortBy === 'age') comparison = a.age - b.age;
        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [students, searchQuery, statusFilter, subjectFilter, progressFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumb & Header */}
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Students' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
                Student Directory
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage enrolled learners, personalized sensory settings, and progress analytics.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  showToast({
                    type: 'info',
                    title: 'Student Roster Exported',
                    message: 'CSV download initiated for enrolled students.',
                  });
                }}
                className="btn-tactile-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Search */}
            <div className="lg:col-span-2 relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by student name or guardian..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6] focus:outline-hidden"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Learners</option>
                <option value="needs_review">Needs Review</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Subject Filter */}
            <div>
              <select
                value={subjectFilter}
                onChange={(e) => {
                  setSubjectFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="General Knowledge">General Knowledge</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>

            {/* Progress Filter */}
            <div>
              <select
                value={progressFilter}
                onChange={(e) => {
                  setProgressFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Progress Levels</option>
                <option value="low">&lt; 50% (Foundational)</option>
                <option value="mid">50% - 75% (Proficient)</option>
                <option value="high">&gt; 75% (Advanced)</option>
              </select>
            </div>
          </div>

          {/* Active Filter Tags */}
          {(searchQuery || statusFilter !== 'all' || subjectFilter !== 'all' || progressFilter !== 'all') && (
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap text-xs">
              <span className="font-bold text-slate-400 text-[11px]">Active Filters:</span>
              {searchQuery && (
                <span className="bg-sky-50 text-[#1CB0F6] border border-sky-200 px-2 py-0.5 rounded-full font-bold">
                  Query: {searchQuery}
                </span>
              )}
              {statusFilter !== 'all' && (
                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                  Status: {statusFilter}
                </span>
              )}
              {subjectFilter !== 'all' && (
                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                  Subject: {subjectFilter}
                </span>
              )}
              {progressFilter !== 'all' && (
                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                  Progress: {progressFilter}
                </span>
              )}
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setSubjectFilter('all');
                  setProgressFilter('all');
                }}
                className="text-[11px] font-bold text-[#FF4B4B] hover:underline cursor-pointer ml-auto"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 bg-slate-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : paginatedStudents.length === 0 ? (
            <EmptyState
              variant="search"
              title="No students match your filters"
              description="Try adjusting your search query, status, or learning domain filter."
              actionText="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSubjectFilter('all');
                setProgressFilter('all');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b-2 border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                    <th className="py-3.5 px-5">
                      <button
                        onClick={() => {
                          setSortBy('name');
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        }}
                        className="flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                      >
                        Student
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">Age</th>
                    <th className="py-3.5 px-3">Learning Level</th>
                    <th className="py-3.5 px-3">Subjects</th>
                    <th className="py-3.5 px-3">
                      <button
                        onClick={() => {
                          setSortBy('progress');
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        }}
                        className="flex items-center gap-1 hover:text-slate-800 cursor-pointer"
                      >
                        Progress
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3.5 px-3">Last Active</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {paginatedStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Student info */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={student.name} src={student.avatar} size="md" />
                          <div>
                            <Link
                              href={`/admin/students/${student.id}`}
                              className="font-extrabold text-sm text-[#3C3C3C] hover:text-[#1CB0F6] transition-colors block"
                            >
                              {student.name}
                            </Link>
                            <span className="text-[11px] text-slate-400 font-medium">
                              Guardian: {student.guardianName}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Age */}
                      <td className="py-4 px-3 font-bold text-slate-700">
                        {student.age} yrs
                      </td>

                      {/* Learning level */}
                      <td className="py-4 px-3">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-extrabold text-[11px]">
                          {student.learningLevel}
                        </span>
                      </td>

                      {/* Subjects */}
                      <td className="py-4 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {student.subjects.map((sub) => (
                            <span
                              key={sub}
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-[#1899D6] border border-sky-100"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Progress */}
                      <td className="py-4 px-3 w-36">
                        <ProgressBar progress={student.overallProgress} size="sm" showLabel />
                      </td>

                      {/* Last Active */}
                      <td className="py-4 px-3 text-slate-500 font-medium text-[11px]">
                        {student.lastActive}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-3">
                        <StatusBadge status={student.status} size="sm" />
                      </td>

                      {/* Action Menu */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Profile */}
                          <Link
                            href={`/admin/students/${student.id}`}
                            className="btn-tactile-blue px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                            title="View Full Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">View</span>
                          </Link>

                          {/* Disable / Reactivate */}
                          <button
                            onClick={() => handleStatusToggle(student)}
                            title={student.status === 'active' ? 'Disable Student' : 'Reactivate Student'}
                            className={`p-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              student.status === 'active'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-[#46A302] border-emerald-200'
                            }`}
                          >
                            {student.status === 'active' ? (
                              <Ban className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete Account */}
                          <button
                            onClick={() => setStudentToDelete(student)}
                            title="Delete Student Account"
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#FF4B4B] border border-rose-200 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          <div className="p-4 bg-slate-50/80 border-t-2 border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              Showing {paginatedStudents.length} of {filteredStudents.length} students
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-xl border border-slate-200 hover:bg-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-xl border border-slate-200 hover:bg-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Required Deletion Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(studentToDelete)}
        onClose={() => setStudentToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete student account?"
        message="This action cannot be undone. All clinical learning logs, assessment history, and sensory preferences will be permanently expunged."
        confirmText="Delete Account"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </AdminLayout>
  );
}
