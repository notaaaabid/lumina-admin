'use client';

import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Eye, 
  Clock, 
  Calendar, 
  ShieldCheck, 
  AlertTriangle,
  X,
  Mail,
  Phone
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/context/ToastContext';
import { applicationsService } from '@/lib/api/apiClient';
import { TeacherApplication, ApplicationStatus } from '@/types';

export default function TeacherApplicationsPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState<TeacherApplication[]>([]);
  const [activeTab, setActiveTab] = useState<ApplicationStatus>('pending');
  const [selectedApp, setSelectedApp] = useState<TeacherApplication | null>(null);
  
  // Reject modal state
  const [rejectingApp, setRejectingApp] = useState<TeacherApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const data = await applicationsService.getAll();
      setApplications(data);
    } catch {
      showToast({ type: 'error', title: 'Could not load applications' });
    }
  };

  const handleApprove = async (app: TeacherApplication) => {
    setIsProcessing(true);
    try {
      const updated = await applicationsService.approve(app.id);
      setApplications((prev) => prev.map((a) => (a.id === app.id ? updated : a)));
      if (selectedApp?.id === app.id) setSelectedApp(updated);
      showToast({
        type: 'success',
        title: 'Teacher Application Approved!',
        message: `${app.applicantName} has been approved and issued faculty credentials.`,
      });
    } catch {
      showToast({ type: 'error', title: 'Approval failed' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingApp) return;
    setIsProcessing(true);
    try {
      const updated = await applicationsService.reject(rejectingApp.id, rejectionReason);
      setApplications((prev) => prev.map((a) => (a.id === rejectingApp.id ? updated : a)));
      if (selectedApp?.id === rejectingApp.id) setSelectedApp(updated);
      showToast({
        type: 'warning',
        title: 'Application Rejected',
        message: `${rejectingApp.applicantName}'s application has been rejected.`,
      });
      setRejectingApp(null);
      setRejectionReason('');
    } catch {
      showToast({ type: 'error', title: 'Rejection failed' });
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredApps = applications.filter((a) => a.status === activeTab);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Teacher Applications' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Teacher Applications Review
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Review credential submissions, clinical background screenings, and special education qualifications.
            </p>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 border-b-2 border-slate-200 pb-2">
          {(['pending', 'approved', 'rejected'] as ApplicationStatus[]).map((tab) => {
            const count = applications.filter((a) => a.status === tab).length;
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-extrabold text-xs capitalize transition-all cursor-pointer ${
                  isActive
                    ? tab === 'pending'
                      ? 'btn-tactile-blue text-white'
                      : tab === 'approved'
                      ? 'btn-tactile-green text-white'
                      : 'btn-tactile-red text-white'
                    : 'bg-white text-slate-600 hover:text-slate-900 border-2 border-slate-200'
                }`}
              >
                <span>{tab} Applications</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-slate-100 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {filteredApps.length === 0 ? (
            <EmptyState
              title={`No ${activeTab} applications`}
              description={`There are currently no teacher candidate submissions categorized under ${activeTab}.`}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <UserAvatar name={app.applicantName} src={app.avatar} size="lg" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#3C3C3C]">
                          {app.applicantName}
                        </h3>
                        <StatusBadge status={app.status} size="sm" />
                      </div>
                      <p className="text-xs font-bold text-[#1CB0F6]">
                        {app.specialization} • {app.experienceYears} Years Experience
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-400 font-medium pt-0.5 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> {app.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Applied on {app.applicationDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {app.subjects.map((s) => (
                        <span key={s} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                          {s}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="btn-tactile-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Details</span>
                      </button>

                      {app.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(app)}
                            disabled={isProcessing}
                            className="btn-tactile-green px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => setRejectingApp(app)}
                            disabled={isProcessing}
                            className="btn-tactile-red px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Application Detail Inspection Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b-2 border-slate-100 pb-4">
              <div className="flex items-center gap-4">
                <UserAvatar name={selectedApp.applicantName} src={selectedApp.avatar} size="lg" />
                <div>
                  <h3 className="text-xl font-extrabold text-[#3C3C3C]">{selectedApp.applicantName}</h3>
                  <p className="text-xs text-slate-500 font-bold">{selectedApp.email} • {selectedApp.phone}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Candidate Qualifications */}
            <div className="space-y-3 text-xs">
              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Candidate Statement</h4>
              <p className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-slate-700 font-medium leading-relaxed italic">
                &ldquo;{selectedApp.coverNote}&rdquo;
              </p>

              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider pt-2">Clinical Credentials</h4>
              <div className="space-y-1.5">
                {selectedApp.qualifications.map((q, i) => (
                  <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-sky-50 text-sky-900 font-bold border border-sky-200">
                    <ShieldCheck className="w-4 h-4 text-[#1CB0F6]" />
                    <span>{q}</span>
                  </div>
                ))}
              </div>

              <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider pt-2">Submitted Documents & Screening</h4>
              <div className="space-y-2">
                {selectedApp.submittedDocuments.map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-500" />
                      <span className="font-bold text-slate-700">{doc.name}</span>
                    </div>
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Background Verified
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t-2 border-slate-100 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              {selectedApp.status === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      setRejectingApp(selectedApp);
                      setSelectedApp(null);
                    }}
                    className="btn-tactile-red px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Reject Application
                  </button>
                  <button
                    onClick={() => handleApprove(selectedApp)}
                    className="btn-tactile-green px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Approve Faculty Member
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Teacher Application Modal (Prompt Specified) */}
      {rejectingApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleRejectSubmit}
            className="bg-white rounded-3xl border-2 border-slate-200 p-6 max-w-md w-full space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-[#FF4B4B] flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button
                type="button"
                onClick={() => setRejectingApp(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#3C3C3C]">Reject teacher application</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Candidate: <strong>{rejectingApp.applicantName}</strong>
              </p>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Optional rejection reason
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Incomplete clinical license documentation or geographic mismatch."
                className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:border-rose-400 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRejectingApp(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="btn-tactile-red px-5 py-2 rounded-xl text-xs font-bold"
              >
                Reject Application
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
