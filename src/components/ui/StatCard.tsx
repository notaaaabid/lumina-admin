import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  isNeutral?: boolean;
  icon: LucideIcon;
  colorScheme: 'green' | 'blue' | 'yellow' | 'orange' | 'purple' | 'teal';
  subtitle?: string;
}

export function StatCard({
  title,
  value,
  change,
  isPositive,
  isNeutral,
  icon: Icon,
  subtitle,
}: StatCardProps) {
  return (
    <div className="rounded-[20px] p-4 sm:p-5 border transition-colors bg-surface border-border-subtle text-ink shadow-[var(--shadow-card)] hover:border-border-strong">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-normal truncate text-text-muted">
          {title}
        </span>
        <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-surface-subtle text-text-muted">
          <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-2xl sm:text-[28px] font-medium text-ink tracking-tight tabular-nums leading-none">
          {value}
        </span>

        {(change || subtitle) && (
          <div className="flex items-center gap-1 min-w-0">
            {change && (
              <span className="inline-flex items-center gap-1 text-[11px] font-normal text-text-muted">
                {isNeutral ? (
                  <Minus className="w-3 h-3 shrink-0" />
                ) : isPositive ? (
                  <TrendingUp className="w-3 h-3 shrink-0" />
                ) : (
                  <TrendingDown className="w-3 h-3 shrink-0" />
                )}
                <span className="truncate">{change}</span>
              </span>
            )}
            {!change && subtitle && (
              <span className="text-[11px] font-normal truncate text-text-muted">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
