'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserCheck,
  BookOpen,
  Layers,
  Sparkles,
  HelpCircle,
  ClipboardCheck,
  Calendar,
  Video,
  BrainCircuit,
  BarChart3,
  Bell,
  Smartphone,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeColor?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navigationGroups: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'People',
    items: [
      { label: 'Students', href: '/admin/students', icon: Users },
      { label: 'Teachers', href: '/admin/teachers', icon: GraduationCap },
      { 
        label: 'Teacher Applications', 
        href: '/admin/teacher-applications', 
        icon: UserCheck,
        badge: 7,
        badgeColor: 'bg-[#FF9600] text-white',
      },
    ],
  },
  {
    title: 'Learning Content',
    items: [
      { label: 'Subjects', href: '/admin/subjects', icon: BookOpen },
      { label: 'Topics', href: '/admin/topics', icon: Layers },
      { label: 'Learning Activities', href: '/admin/activities', icon: Sparkles },
      { label: 'Questions', href: '/admin/questions', icon: HelpCircle },
      { label: 'Assessments', href: '/admin/assessments', icon: ClipboardCheck },
    ],
  },
  {
    title: 'Sessions',
    items: [
      { label: 'Bookings', href: '/admin/bookings', icon: Calendar },
      { label: 'Sessions', href: '/admin/sessions', icon: Video },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'AI Recommendations', href: '/admin/ai-recommendations', icon: BrainCircuit },
      { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'System',
    items: [
      { 
        label: 'Notifications', 
        href: '/admin/notifications', 
        icon: Bell,
        badge: 2,
        badgeColor: 'bg-[#1CB0F6] text-white',
      },
      { label: 'App Settings', href: '/admin/app-settings', icon: Smartphone },
      { label: 'Admin Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ isMobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { signOut } = useAuth();

  const handleNavClick = () => {
    if (onMobileClose) {
      onMobileClose();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-white border-r-2 border-slate-200 flex flex-col transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-20' : 'w-72'
        } ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 px-5 flex items-center justify-between border-b-2 border-slate-100 shrink-0">
          <Link
            href="/admin/dashboard"
            onClick={handleNavClick}
            className="flex items-center gap-3 group overflow-hidden"
          >
            {/* Custom AutiLearn Brand Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#58CC02] to-[#46A302] border-b-4 border-[#357D01] flex items-center justify-center text-white shadow-md shrink-0 group-hover:scale-105 transition-transform">
              <svg 
                className="w-7 h-7" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5z" />
                <path d="M19 11v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
                <line x1="8" y1="22" x2="16" y2="22" />
              </svg>
            </div>

            {!isCollapsed && (
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-black text-[#3C3C3C] tracking-tight">
                    Auti<span className="text-[#58CC02]">Learn</span>
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#1CB0F6] animate-pulse" />
                </div>
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500">
                  Control Center
                </span>
              </div>
            )}
          </Link>

          {/* Desktop Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-100 items-center justify-center transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Scrollable Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navigationGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!isCollapsed && (
                <h4 className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  {group.title}
                </h4>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavClick}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-sm transition-all duration-150 relative group ${
                      isActive
                        ? 'bg-[#58CC02]/10 text-[#46A302] border-2 border-[#58CC02]/30 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-[#58CC02] text-white shadow-xs'
                          : 'text-slate-500 group-hover:text-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    {!isCollapsed && (
                      <span className="flex-1 truncate tracking-tight">{item.label}</span>
                    )}

                    {!isCollapsed && item.badge !== undefined && (
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full shrink-0 shadow-xs ${
                          item.badgeColor || 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {isCollapsed && item.badge !== undefined && (
                      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF9600]" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer Admin Status & Logout */}
        <div className="p-3 border-t-2 border-slate-100 bg-slate-50 shrink-0">
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} gap-2`}>
            {!isCollapsed && (
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#58CC02]" />
                <span className="truncate">Admin v2.4 (HIPAA/FERPA)</span>
              </div>
            )}
            <button
              onClick={() => signOut()}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-[#FF4B4B] hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
