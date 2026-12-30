import React from 'react';
import { LucideIcon, Search, Sparkles, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
  variant?: 'search' | 'error' | 'default';
}

export function EmptyState({
  title,
  description,
  icon: Icon = Sparkles,
  actionText,
  onAction,
  variant = 'default',
}: EmptyStateProps) {
  const IconComponent =
    variant === 'search' ? Search : variant === 'error' ? AlertCircle : Icon;

  const iconContainerClass =
    variant === 'error'
      ? 'bg-danger-light text-danger-text border border-danger-border'
      : 'bg-surface-subtle text-ink border border-border-subtle';

  return (
    <div className="bg-surface rounded-[24px] border border-border-subtle p-10 flex flex-col items-center justify-center text-center max-w-md mx-auto my-8 shadow-[var(--shadow-card)]">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 ${iconContainerClass}`}>
        <IconComponent className="w-6 h-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-lg font-medium text-ink tracking-tight">{title}</h3>
      <p className="text-sm text-text-muted mt-1.5 leading-relaxed font-normal">
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 ref-btn-primary px-5 py-2.5 text-sm flex items-center gap-2"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
