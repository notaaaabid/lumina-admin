import React from 'react';

export function LoadingSkeleton({
  rows = 5,
  type = 'table'
}: {
  rows?: number;
  type?: 'table' | 'cards' | 'profile'
}) {
  if (type === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-surface rounded-[20px] p-5 border border-border-subtle h-32">
            <div className="flex justify-between items-center">
              <div className="h-3.5 bg-surface-subtle rounded-full w-24"></div>
              <div className="h-8 w-8 bg-surface-subtle rounded-full"></div>
            </div>
            <div className="h-7 bg-surface-subtle rounded-full w-28 mt-4"></div>
            <div className="h-3 bg-divider rounded-full w-36 mt-3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'profile') {
    return (
      <div className="bg-surface rounded-[24px] p-8 border border-border-subtle space-y-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-surface-subtle rounded-full"></div>
          <div className="space-y-2.5">
            <div className="h-5 bg-surface-subtle rounded-full w-48"></div>
            <div className="h-3.5 bg-divider rounded-full w-32"></div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-surface-subtle rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-[20px] border border-border-subtle overflow-hidden">
      <div className="h-11 bg-surface-subtle border-b border-divider"></div>
      <div className="divide-y divide-divider">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-surface-subtle rounded-full"></div>
              <div className="space-y-2">
                <div className="h-3.5 bg-surface-subtle rounded-full w-32"></div>
                <div className="h-3 bg-divider rounded-full w-20"></div>
              </div>
            </div>
            <div className="h-3.5 bg-surface-subtle rounded-full w-24"></div>
            <div className="h-3.5 bg-divider rounded-full w-16"></div>
            <div className="h-8 bg-surface-subtle rounded-full w-20"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
