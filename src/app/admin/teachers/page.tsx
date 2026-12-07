'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { 
  GraduationCap, 
  Search, 
  Filter, 
  Star, 
  Eye, 
  Ban, 
  CheckCircle, 
  Trash2,
  Phone,
  Mail,
  Award,
  ChevronLeft,
  ChevronRight,
  Plus
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { teachersService } from '@/lib/api/apiClient';
import { Teacher, TeacherStatus, SubjectType } from '@/types';

export default function TeachersPage() {
  const { showToast } = useToast();

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');

  // Modal states
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    setIsLoading(true);
    try {
      const data = await teachersService.getAll();
      setTeachers(data);
    } catch {
      showToast({ type: 'error', title: 'Failed to load teachers' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusToggle = async (teacher: Teacher) => {
    const nextStatus: TeacherStatus = teacher.status === 'active' ? 'disabled' : 'active';
    try {
      await teachersService.updateStatus(teacher.id, nextStatus);
      setTeachers((prev) =>
        prev.map((t) => (t.id === teacher.id ? { ...t, status: nextStatus } : t))
      );
      showToast({
        type: 'success',
        title: `Teacher ${nextStatus === 'active' ? 'Reactivated' : 'Disabled'}`,
        message: `${teacher.name}'s instructional status has been updated.`,
      });
    } catch {
      showToast({ type: 'error', title: 'Failed to update teacher status' });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!teacherToDelete) return;
    setIsDeleting(true);
    try {
      await teachersService.delete(teacherToDelete.id);
      setTeachers((prev) => prev.filter((t) => t.id !== teacherToDelete.id));
      showToast({
        type: 'success',
        title: 'Teacher Profile Removed',
        message: `${teacherToDelete.name} has been removed from the teaching faculty.`,
      });
      setTeacherToDelete(null);
    } catch {
      showToast({ type: 'error', title: 'Failed to delete teacher' });
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredTeachers = useMemo(() => {
    return teachers.filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.specialization.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchesSubject =
        subjectFilter === 'all' || t.subjects.includes(subjectFilter as SubjectType);
      const matchesSpecialization =
        specializationFilter === 'all' || t.specialization.includes(specializationFilter);

      return matchesSearch && matchesStatus && matchesSubject && matchesSpecialization;
    });
  }, [teachers, searchQuery, statusFilter, subjectFilter, specializationFilter]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumb & Header */}
        <div className="space-y-2">
          <Breadcrumbs items={[{ label: 'Teachers' }]} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
                Teaching Faculty
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage verified special education teachers, BCBAs, speech therapists, and sessions.
              </p>
            </div>
            <Link
              href="/admin/teacher-applications"
              className="btn-tactile-green px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Review Applications (7)</span>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search teacher by name or skill..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C] focus:bg-white focus:border-[#1CB0F6]"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Faculty</option>
                <option value="on_leave">On Leave</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>

            {/* Subject Filter */}
            <div>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="English">English</option>
                <option value="General Knowledge">General Knowledge</option>
                <option value="Life Skills">Life Skills</option>
              </select>
            </div>

            {/* Specialization Filter */}
            <div>
              <select
                value={specializationFilter}
                onChange={(e) => setSpecializationFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:bg-white focus:border-[#1CB0F6]"
              >
                <option value="all">All Specializations</option>
                <option value="BCBA">Behavior Analysts (BCBA)</option>
                <option value="Special Needs">Special Needs Educators</option>
                <option value="Speech">Speech & Language (SLP)</option>
                <option value="Occupational">Occupational Therapists</option>
              </select>
            </div>
          </div>
        </div>

        {/* Teachers Table */}
        <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-slate-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : filteredTeachers.length === 0 ? (
            <EmptyState
              variant="search"
              title="No teachers found"
              description="No faculty members match your filter criteria."
              actionText="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSubjectFilter('all');
                setSpecializationFilter('all');
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b-2 border-slate-100 text-slate-500 font-extrabold uppercase tracking-wider">
                    <th className="py-3.5 px-5">Teacher</th>
                    <th className="py-3.5 px-3">Specialization</th>
                    <th className="py-3.5 px-3">Subjects</th>
                    <th className="py-3.5 px-3">Sessions</th>
                    <th className="py-3.5 px-3">Rating</th>
                    <th className="py-3.5 px-3">Availability</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Teacher info */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={teacher.name} src={teacher.avatar} size="md" />
                          <div>
                            <Link
                              href={`/admin/teachers/${teacher.id}`}
                              className="font-extrabold text-sm text-[#3C3C3C] hover:text-[#1CB0F6] transition-colors block"
                            >
                              {teacher.name}
                            </Link>
                            <span className="text-[11px] text-slate-400 font-medium">{teacher.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Specialization */}
                      <td className="py-4 px-3">
                        <span className="font-extrabold text-slate-700 block max-w-[180px] truncate">
                          {teacher.specialization}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {teacher.experienceYears} yrs experience
                        </span>
                      </td>

                      {/* Subjects */}
                      <td className="py-4 px-3">
                        <div className="flex flex-wrap gap-1 max-w-[130px]">
                          {teacher.subjects.map((sub) => (
                            <span
                              key={sub}
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-50 text-[#1899D6] border border-sky-100"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Sessions */}
                      <td className="py-4 px-3 font-extrabold text-slate-800">
                        {teacher.totalSessions} sessions
                      </td>

                      {/* Rating */}
                      <td className="py-4 px-3">
                        <div className="flex items-center gap-1 font-black text-amber-900 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 w-max">
                          <Star className="w-3.5 h-3.5 fill-[#FFC800] text-[#FFC800]" />
                          <span>{teacher.rating}</span>
                        </div>
                      </td>

                      {/* Availability */}
                      <td className="py-4 px-3 text-[11px] text-slate-500 font-medium max-w-[140px] truncate">
                        {teacher.availability}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-3">
                        <StatusBadge status={teacher.status} size="sm" />
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/teachers/${teacher.id}`}
                            className="btn-tactile-blue px-2.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1"
                            title="View Faculty Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Profile</span>
                          </Link>

                          <button
                            onClick={() => handleStatusToggle(teacher)}
                            title={teacher.status === 'active' ? 'Disable Faculty Access' : 'Reactivate Teacher'}
                            className={`p-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              teacher.status === 'active'
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-[#46A302] border-emerald-200'
                            }`}
                          >
                            {teacher.status === 'active' ? (
                              <Ban className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => setTeacherToDelete(teacher)}
                            title="Delete Teacher"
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
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={Boolean(teacherToDelete)}
        onClose={() => setTeacherToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete teacher profile?"
        message="This will remove the teacher from active faculty assignments and cancel any uncompleted bookings."
        confirmText="Delete Teacher"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </AdminLayout>
  );
}
