'use client';

import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw, X } from 'lucide-react';

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => {
      setIsOffline(true);
      setDismissed(false);
    };

    // Check initial online status
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      }
    };
  }, []);

  if (!isOffline || dismissed) {
    return null;
  }

  return (
    <div 
      className="bg-[#FF9600] border-b-2 border-[#D97F00] text-white px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs md:text-sm font-bold animate-in slide-in-from-top-full duration-200 sticky top-0 z-50"
      role="alert"
    >
      <div className="flex items-center gap-2.5 mx-auto">
        <WifiOff className="w-4 h-4 shrink-0 animate-bounce" />
        <span>You appear to be offline. Changes will sync when you&apos;re back online.</span>
        <button
          onClick={() => window.location.reload()}
          className="ml-2 underline hover:opacity-80 flex items-center gap-1 font-extrabold cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" /> Retry Now
        </button>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-white/80 hover:text-white p-1 rounded-md"
        aria-label="Dismiss offline banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
