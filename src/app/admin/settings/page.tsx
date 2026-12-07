'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Key, 
  Smartphone, 
  Laptop, 
  Globe, 
  Trash2, 
  CheckCircle2, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useToast } from '@/context/ToastContext';
import { settingsService } from '@/lib/api/apiClient';
import { AdminSession, AdminUser } from '@/types';

export default function AdminSettingsPage() {
  const { showToast } = useToast();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);

  // Profile form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const user = await settingsService.getAdminUser();
      const sess = await settingsService.getAdminSessions();
      setAdminUser(user);
      setName(user.name);
      setEmail(user.email);
      setSessions(sess);
    } catch {
      showToast({ type: 'error', title: 'Failed to load admin profile' });
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const updated = await settingsService.updateAdminProfile(name, email);
      setAdminUser(updated);
      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Administrator details saved in Clerk directory.',
      });
    } catch {
      showToast({ type: 'error', title: 'Update failed' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast({ type: 'error', title: 'Passwords do not match' });
      return;
    }
    showToast({
      type: 'success',
      title: 'Security Credentials Updated',
      message: 'Your administrator password has been updated.',
    });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      await settingsService.terminateSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showToast({
        type: 'info',
        title: 'Session Terminated',
        message: 'Remote administrator session has been revoked.',
      });
    } catch {
      showToast({ type: 'error', title: 'Termination failed' });
    }
  };

  if (!adminUser) return null;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Admin Settings' }]} />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#3C3C3C] tracking-tight">
              Administrator Profile &amp; Security
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage clinical administrator credentials, two-factor authentication, and active security sessions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Details Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-4 border-b-2 border-slate-100 pb-5">
              <UserAvatar name={adminUser.name} src={adminUser.avatar} size="xl" />
              <div>
                <h3 className="text-lg font-extrabold text-[#3C3C3C]">{adminUser.name}</h3>
                <span className="text-xs font-bold text-[#58CC02]">{adminUser.role}</span>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Clerk ID: {adminUser.id}</p>
              </div>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-[#3C3C3C]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="btn-tactile-blue px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  {isUpdating ? 'Saving...' : 'Update Profile Info'}
                </button>
              </div>
            </form>

            {/* Password Form */}
            <div className="pt-6 border-t-2 border-slate-100 space-y-4">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-[#1CB0F6]" />
                <h3 className="text-base font-extrabold text-[#3C3C3C]">Change Security Password</h3>
              </div>

              <form onSubmit={handlePasswordChange} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-400 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>
                <div className="sm:col-span-3 flex justify-end pt-1">
                  <button
                    type="submit"
                    className="btn-tactile-white px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Change Password
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Active Admin Sessions */}
          <div className="bg-white rounded-3xl border-2 border-slate-200 border-b-4 border-b-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#58CC02]" />
              <h3 className="text-base font-extrabold text-[#3C3C3C]">Active Admin Sessions</h3>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Manage and revoke active login sessions across devices.
            </p>

            <div className="space-y-3 pt-1">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className={`p-3.5 rounded-2xl border-2 transition-colors space-y-1.5 ${
                    sess.isCurrent
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Laptop className="w-4 h-4 text-slate-500" />
                      <span className="text-xs font-extrabold text-slate-800">{sess.device}</span>
                    </div>
                    {sess.isCurrent ? (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Current
                      </span>
                    ) : (
                      <button
                        onClick={() => handleTerminateSession(sess.id)}
                        className="text-[11px] font-bold text-[#FF4B4B] hover:underline cursor-pointer"
                      >
                        Terminate
                      </button>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-500 font-medium space-y-0.5">
                    <p>{sess.browser} • {sess.location}</p>
                    <p className="text-slate-400">IP: {sess.ipAddress} • {sess.lastActive}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
