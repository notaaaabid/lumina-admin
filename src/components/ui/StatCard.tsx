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

const colorMap = {
  green: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    borderBottom: 'border-b-[#46A302]',
    iconBg: 'bg-[#58CC02]',
    iconColor: 'text-white',
    badge: 'bg-emerald-100 text-emerald-800',
  },
  blue: {
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    borderBottom: 'border-b-[#1899D6]',
    iconBg: 'bg-[#1CB0F6]',
    iconColor: 'text-white',
    badge: 'bg-sky-100 text-sky-800',
  },
  yellow: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    borderBottom: 'border-b-[#D9A300]',
    iconBg: 'bg-[#FFC800]',
    iconColor: 'text-slate-900',
    badge: 'bg-amber-100 text-amber-900',
  },
  orange: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    borderBottom: 'border-b-[#D97F00]',
    iconBg: 'bg-[#FF9600]',
    iconColor: 'text-white',
    badge: 'bg-orange-100 text-orange-900',
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    borderBottom: 'border-b-[#B25BF0]',
    iconBg: 'bg-[#CE82FF]',
    iconColor: 'text-white',
    badge: 'bg-purple-100 text-purple-900',
  },
  teal: {
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    borderBottom: 'border-b-[#009E89]',
    iconBg: 'bg-[#00BFA6]',
    iconColor: 'text-white',
    badge: 'bg-teal-100 text-teal-900',
  },
};

export function StatCard({
  title,
  value,
  change,
  isPositive,
  isNeutral,
  icon: Icon,
  colorScheme,
  subtitle,
}: StatCardProps) {
  const c = colorMap[colorScheme];

  return (
    <div className={`bg-white rounded-2xl p-5 border-2 border-slate-200 border-b-4 ${c.borderBottom} shadow-sm hover:shadow-md transition-all`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 truncate">
          {title}
        </span>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${c.iconBg} ${c.iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold text-[#3C3C3C] tracking-tight">
          {value}
        </span>
      </div>

      {(change || subtitle) && (
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {change && (
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${c.badge}`}>
              {isNeutral ? (
                <Minus className="w-3 h-3" />
              ) : isPositive ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {change}
            </span>
          )}
          {subtitle && (
            <span className="text-xs text-slate-500 font-medium truncate">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
