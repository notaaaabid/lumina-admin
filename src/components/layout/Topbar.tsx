'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Menu, 
  Search, 
  Bell, 
  ChevronDown, 
  Shield, 
  LogOut, 
  Check, 
  Smartphone,
  ExternalLink,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAuth, useUser } from '@/context/AuthContext';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { mockNotifications } from '@/lib/mock-data/mockData';

interface TopbarProps {
  onMobileMenuToggle: () => void;
}

export function Topbar({ onMobileMenuToggle }: TopbarProps) {
  const { user } = useUser();
  const { signOut } = useAuth();
  
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [simulatedOffline, setSimulatedOffline] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = mockNotifications.filter((n) => n.status === 'unread').length;

  return (
    <header className="h-20 bg-white border-b-2 border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-xs">
      {/* Left side: Hamburger button + Search */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Global Search Bar */}
        <div className="relative flex-1 hidden sm:block">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search students, teachers, activities, questions (⌘K)..."
            className="w-full pl-10 pr-12 py-2 bg-slate-100/80 border-2 border-slate-200 rounded-xl text-sm font-medium text-[#3C3C3C] placeholder:text-slate-500 focus:bg-white focus:border-[#1CB0F6] focus:outline-hidden transition-all"
          />
          <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-[11px] font-bold text-slate-500 pointer-events-none">
            ⌘K
          </span>
        </div>
      </div>

      {/* Right side: Tools, Notifications & Profile */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Offline simulator toggle button for testing */}
        <button
          onClick={() => {
            const nextState = !simulatedOffline;
            setSimulatedOffline(nextState);
            if (nextState) {
              window.dispatchEvent(new Event('offline'));
            } else {
              window.dispatchEvent(new Event('online'));
            }
          }}
          title={simulatedOffline ? 'Simulating Offline Mode (Click to go online)' : 'Test Offline Banner'}
          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
            simulatedOffline
              ? 'bg-amber-100 text-amber-900 border-amber-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
          }`}
        >
          {simulatedOffline ? <WifiOff className="w-3.5 h-3.5 text-[#FF9600]" /> : <Wifi className="w-3.5 h-3.5 text-slate-400" />}
          <span className="hidden md:inline">{simulatedOffline ? 'Offline Demo' : 'Live Sync'}</span>
        </button>

        {/* Mobile App Sync link */}
        <Link
          href="/admin/app-settings"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#1CB0F6] bg-sky-50 border border-sky-200 hover:bg-sky-100 transition-colors"
          title="AutiLearn Mobile Remote Configuration"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Mobile App Config</span>
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="w-10 h-10 rounded-xl border-2 border-slate-200 hover:border-slate-300 bg-white flex items-center justify-center text-slate-600 relative transition-all cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF9600] border-2 border-white text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl border-2 border-slate-200 shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 bg-slate-50 border-b-2 border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-sm text-[#3C3C3C]">Notifications</h4>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#1CB0F6] text-white">
                    {unreadCount} new
                  </span>
                </div>
                <Link
                  href="/admin/notifications"
                  onClick={() => setIsNotifOpen(false)}
                  className="text-xs font-bold text-[#1CB0F6] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {mockNotifications.slice(0, 4).map((notif) => (
                  <Link
                    key={notif.id}
                    href={notif.actionUrl || '/admin/notifications'}
                    onClick={() => setIsNotifOpen(false)}
                    className={`p-3.5 flex gap-3 hover:bg-slate-50 transition-colors block ${
                      notif.status === 'unread' ? 'bg-sky-50/40' : ''
                    }`}
                  >
                    <div className="w-2 h-2 rounded-full bg-[#1CB0F6] mt-1.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#3C3C3C] truncate">{notif.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{notif.message}</p>
                      <span className="text-[10px] font-bold text-slate-400 mt-1 block">{notif.date}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all cursor-pointer"
            aria-expanded={isProfileOpen}
          >
            <UserAvatar
              name={user?.name || 'Admin'}
              src={user?.avatar}
              size="md"
              showOnlineStatus
              isOnline
            />
            <div className="hidden md:flex flex-col text-left">
              <span className="text-sm font-extrabold text-[#3C3C3C] leading-none">
                {user?.name || 'Dr. Sarah Jenkins'}
              </span>
              <span className="text-[11px] font-bold text-[#58CC02] mt-0.5">
                {user?.role || 'Super Administrator'}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl border-2 border-slate-200 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-3 border-b-2 border-slate-100">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Signed in as</p>
                <p className="text-sm font-extrabold text-[#3C3C3C] truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <Shield className="w-3 h-3" /> MFA Protected
                </div>
              </div>

              <div className="py-1">
                <Link
                  href="/admin/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <Shield className="w-4 h-4 text-slate-400" />
                  Admin Profile & Security
                </Link>
                <Link
                  href="/admin/permission-denied"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                  Simulate Restricted Role
                </Link>
              </div>

              <div className="pt-1 border-t-2 border-slate-100">
                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    signOut();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#FF4B4B] hover:bg-rose-50 transition-colors text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
