'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { WifiOff, RefreshCw, X } from 'lucide-react';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function getSnapshot() {
  return !navigator.onLine;
}

function getServerSnapshot() {
  return false;
}

export function OfflineBanner() {
  const isOffline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [dismissed, setDismissed] = useState(false);

  if (!isOffline || dismissed) {
    return null;
  }

  return (
    <div
      className="bg-warning-light border-b border-warning-border text-warning-text px-4 py-2.5 flex items-center justify-between gap-3 text-xs md:text-sm font-medium sticky top-0 z-50 transition-opacity duration-200"
      role="alert"
    >
      <div className="flex items-center gap-2.5 mx-auto">
        <WifiOff className="w-4 h-4 shrink-0" strokeWidth={1.6} />
        <span>You appear to be offline. Check your connection and try again.</span>
        <button
          onClick={() => window.location.reload()}
          className="ml-2 underline hover:opacity-80 flex items-center gap-1 font-medium cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" /> Retry Now
        </button>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-warning-text/80 hover:text-warning-text p-1.5 rounded-full cursor-pointer"
        aria-label="Dismiss offline banner"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
