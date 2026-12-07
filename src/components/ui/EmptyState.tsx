import React from 'react';
import { LucideIcon, Search, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
  variant?: 'search' | 'default';
}

export function EmptyState({
  title,
  description,
  icon: Icon = Sparkles,
  actionText,
  onAction,
  variant = 'default',
}: EmptyStateProps) {
  const IconComponent = variant === 'search' ? Search : Icon;

  return (
    <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-10 flex flex-col items-center justify-center text-center max-w-md mx-auto my-8">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4 border border-slate-200">
        <IconComponent className="w-8 h-8 text-[#1CB0F6]" />
      </div>
      <h3 className="text-lg font-extrabold text-[#3C3C3C] tracking-tight">{title}</h3>
      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed font-medium">
        {description}
      </p>

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 btn-tactile-blue px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ 
  rows = 5,
  type = 'table' 
}: { 
  rows?: number; 
  type?: 'table' | 'cards' | 'profile' 
}) {
  if (type === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-2xl p-6 border-2 border-slate-100 h-36">
            <div className="flex justify-between items-center">
              <div className="h-4 bg-slate-200 rounded w-24"></div>
              <div className="h-10 w-10 bg-slate-200 rounded-xl"></div>
            </div>
            <div className="h-8 bg-slate-200 rounded w-28 mt-4"></div>
            <div className="h-3 bg-slate-200 rounded w-36 mt-3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'profile') {
    return (
      <div className="bg-white rounded-3xl p-8 border-2 border-slate-200 animate-pulse space-y-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-slate-200 rounded-2xl"></div>
          <div className="space-y-2">
            <div className="h-6 bg-slate-200 rounded w-48"></div>
            <div className="h-4 bg-slate-200 rounded w-32"></div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden animate-pulse">
      <div className="h-12 bg-slate-100 border-b border-slate-200"></div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-xl"></div>
              <div className="space-y-1.5">
                <div className="h-4 bg-slate-200 rounded w-32"></div>
                <div className="h-3 bg-slate-200 rounded w-20"></div>
              </div>
            </div>
            <div className="h-4 bg-slate-200 rounded w-24"></div>
            <div className="h-4 bg-slate-200 rounded w-16"></div>
            <div className="h-8 bg-slate-200 rounded w-20"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
