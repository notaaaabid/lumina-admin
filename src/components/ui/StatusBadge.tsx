import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  XCircle, 
  PauseCircle, 
  CalendarClock,
  Sparkles
} from 'lucide-react';

export type StatusVariant = 
  | 'active' 
  | 'pending' 
  | 'needs_review' 
  | 'inactive' 
  | 'disabled' 
  | 'approved' 
  | 'rejected' 
  | 'upcoming' 
  | 'completed' 
  | 'cancelled' 
  | 'rescheduled'
  | 'on_leave'
  | 'published'
  | 'draft'
  | 'archived';

interface StatusBadgeProps {
  status: StatusVariant | string;
  size?: 'sm' | 'md';
  customLabel?: string;
}

export function StatusBadge({ status, size = 'sm', customLabel }: StatusBadgeProps) {
  const norm = status.toLowerCase().replace(/ /g, '_');

  const getBadgeConfig = () => {
    switch (norm) {
      case 'active':
      case 'approved':
      case 'published':
      case 'completed':
        return {
          bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          dot: 'bg-[#58CC02]',
          icon: CheckCircle2,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1),
        };
      case 'pending':
      case 'draft':
      case 'upcoming':
        return {
          bg: 'bg-amber-100 text-amber-800 border-amber-300',
          dot: 'bg-[#FFC800]',
          icon: Clock,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1),
        };
      case 'needs_review':
        return {
          bg: 'bg-orange-100 text-orange-800 border-orange-300',
          dot: 'bg-[#FF9600]',
          icon: AlertCircle,
          defaultLabel: 'Needs Review',
        };
      case 'rescheduled':
        return {
          bg: 'bg-purple-100 text-purple-800 border-purple-300',
          dot: 'bg-[#CE82FF]',
          icon: CalendarClock,
          defaultLabel: 'Rescheduled',
        };
      case 'on_leave':
        return {
          bg: 'bg-sky-100 text-sky-800 border-sky-300',
          dot: 'bg-[#1CB0F6]',
          icon: PauseCircle,
          defaultLabel: 'On Leave',
        };
      case 'inactive':
      case 'archived':
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          dot: 'bg-slate-400',
          icon: PauseCircle,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1),
        };
      case 'disabled':
      case 'rejected':
      case 'cancelled':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-300',
          dot: 'bg-[#FF4B4B]',
          icon: XCircle,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1),
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-700 border-slate-300',
          dot: 'bg-slate-400',
          icon: Sparkles,
          defaultLabel: status,
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  const sizeClasses = size === 'sm' 
    ? 'text-xs px-2.5 py-0.5 gap-1.5' 
    : 'text-sm px-3 py-1 gap-2';

  return (
    <span 
      className={`inline-flex items-center font-bold rounded-full border ${config.bg} ${sizeClasses} transition-all`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{customLabel || config.defaultLabel}</span>
    </span>
  );
}
