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
  green: {
    bar: 'bg-[#58CC02]',
    shadow: 'shadow-[inset_0_-2px_0_0_#46A302]',
  },
  blue: {
    bar: 'bg-[#1CB0F6]',
    shadow: 'shadow-[inset_0_-2px_0_0_#1899D6]',
  },
  yellow: {
    bar: 'bg-[#FFC800]',
    shadow: 'shadow-[inset_0_-2px_0_0_#D9A300]',
  },
  orange: {
    bar: 'bg-[#FF9600]',
    shadow: 'shadow-[inset_0_-2px_0_0_#D97F00]',
  },
  purple: {
    bar: 'bg-[#CE82FF]',
    shadow: 'shadow-[inset_0_-2px_0_0_#B25BF0]',
  },
  teal: {
    bar: 'bg-[#00BFA6]',
    shadow: 'shadow-[inset_0_-2px_0_0_#009E89]',
  },
};

export function ProgressBar({
  progress,
  color = 'green',
  size = 'md',
  showLabel = false,
  labelPosition = 'right',
  animated = true,
}: ProgressBarProps) {
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));
  const c = colorStyles[color];

  const heightClass = {
    sm: 'h-2.5',
    md: 'h-4',
    lg: 'h-5',
  }[size];

  return (
    <div className={`w-full ${labelPosition === 'right' ? 'flex items-center gap-3' : 'space-y-1'}`}>
      {showLabel && labelPosition === 'top' && (
        <div className="flex justify-between text-xs font-bold text-slate-600">
          <span>Progress</span>
          <span>{clampedProgress}%</span>
        </div>
      )}

      <div className={`flex-1 w-full bg-slate-200/80 rounded-full overflow-hidden p-0.5 border border-slate-300 ${heightClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${c.bar} ${c.shadow} ${
            animated ? 'relative overflow-hidden' : ''
          }`}
          style={{ width: `${clampedProgress}%` }}
        >
          {animated && (
            <div className="absolute inset-0 bg-white/20 -skew-x-12 translate-x-[-100%] animate-[shimmer_2s_infinite]" />
          )}
        </div>
      </div>

      {showLabel && labelPosition === 'right' && (
        <span className="text-xs font-extrabold text-[#3C3C3C] w-9 text-right shrink-0">
          {clampedProgress}%
        </span>
      )}
    </div>
  );
}
