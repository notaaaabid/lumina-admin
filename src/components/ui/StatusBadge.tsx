import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  FileText,
  Sparkles
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
  customLabel?: string;
}

export function StatusBadge({ status, size = 'sm', customLabel }: StatusBadgeProps) {
  const norm = status.toLowerCase().replace(/ /g, '_');

  const getBadgeConfig = () => {
    switch (norm) {
      case 'active':
      case 'approved':
      case 'verified':
      case 'completed':
        return {
          pill: 'bg-success-light text-success-text border-success-border',
          dot: 'bg-success-dot',
          icon: CheckCircle2,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(),
        };
      case 'confirmed':
        return {
          pill: 'bg-accent-soft text-ink border-accent-border',
          dot: 'bg-ink',
          icon: CheckCircle2,
          defaultLabel: 'Confirmed',
        };
      case 'pending':
      case 'requested':
      case 'submitted':
      case 'assigned':
      case 'reviewed':
        return {
          pill: 'bg-warning-light text-warning-text border-warning-border',
          dot: 'bg-warning-dot',
          icon: Clock,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(),
        };
      case 'needs_review':
        return {
          pill: 'bg-warning-light text-warning-text border-warning-border',
          dot: 'bg-warning-dot',
          icon: AlertCircle,
          defaultLabel: 'Needs Review',
        };
      case 'draft':
      case 'inactive':
        return {
          pill: 'bg-neutral-light text-neutral-text border-neutral-border',
          dot: 'bg-neutral-dot',
          icon: FileText,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(),
        };
      case 'disabled':
      case 'rejected':
      case 'cancelled':
        return {
          pill: 'bg-danger-light text-danger-text border-danger-border',
          dot: 'bg-danger-dot',
          icon: XCircle,
          defaultLabel: status.charAt(0).toUpperCase() + status.slice(1).toLowerCase(),
        };
      default:
        return {
          pill: 'bg-neutral-light text-neutral-text border-neutral-border',
          dot: 'bg-neutral-dot',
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
      className={`inline-flex items-center font-medium rounded-full border ${config.pill} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} aria-hidden="true" />
      <Icon className="w-3 h-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>{customLabel || config.defaultLabel}</span>
    </span>
  );
}
