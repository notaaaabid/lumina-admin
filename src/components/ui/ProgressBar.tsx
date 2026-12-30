import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  color?: 'green' | 'blue' | 'yellow' | 'orange' | 'purple' | 'teal';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  labelPosition?: 'right' | 'top';
  animated?: boolean;
}

const colorStyles = {
  green: 'bg-success-dot',
  blue: 'bg-ink',
  yellow: 'bg-accent',
  orange: 'bg-warning-dot',
  purple: 'bg-ink-soft',
  teal: 'bg-success-dot',
};

export function ProgressBar({
  progress,
  color = 'green',
  size = 'md',
  showLabel = false,
  labelPosition = 'right',
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const barClass = colorStyles[color];

  const heightClass = {
    sm: 'h-2',
    md: 'h-2.5',
    lg: 'h-3.5',
  }[size];

  return (
    <div className={`w-full ${labelPosition === 'right' ? 'flex items-center gap-3' : 'space-y-1.5'}`}>
      {showLabel && labelPosition === 'top' && (
        <div className="flex justify-between text-xs font-normal text-text-muted">
          <span>Progress</span>
          <span className="text-ink font-medium tabular-nums">{clampedProgress}%</span>
        </div>
      )}

      <div className={`flex-1 w-full bg-surface-subtle rounded-full overflow-hidden border border-divider ${heightClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${barClass}`}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>

      {showLabel && labelPosition === 'right' && (
        <span className="text-xs font-medium text-ink w-9 text-right shrink-0 tabular-nums">
          {clampedProgress}%
        </span>
      )}
    </div>
  );
}
