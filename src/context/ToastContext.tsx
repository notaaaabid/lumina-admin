'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastContextType {
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(({ type, title, message, duration = 4000 }: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newToast: ToastMessage = { id, type, title, message, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const getToastStyles = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-surface text-ink border-border-subtle',
          iconWrap: 'bg-success-light text-success-text border border-success-border',
          icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
        };
      case 'error':
        return {
          bg: 'bg-surface text-ink border-danger-border',
          iconWrap: 'bg-danger-light text-danger-text border border-danger-border',
          icon: <AlertCircle className="w-4 h-4 shrink-0" />,
        };
      case 'warning':
        return {
          bg: 'bg-surface text-ink border-warning-border',
          iconWrap: 'bg-warning-light text-warning-text border border-warning-border',
          icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
        };
      case 'info':
      default:
        return {
          bg: 'bg-surface text-ink border-border-subtle',
          iconWrap: 'bg-accent text-ink border border-accent-border',
          icon: <Info className="w-4 h-4 shrink-0" />,
        };
    }
  };

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-md w-full px-4 pointer-events-none"
      >
        {toasts.map((toast) => {
          const style = getToastStyles(toast.type);
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-[20px] border shadow-[var(--shadow-elevated)] transition-opacity duration-200 ${style.bg}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${style.iconWrap}`}>
                {style.icon}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <h4 className="font-medium text-sm leading-snug text-ink">{toast.title}</h4>
                {toast.message && (
                  <p className="text-xs text-text-muted mt-0.5 leading-relaxed font-normal">{toast.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-text-muted hover:text-ink p-1.5 rounded-full hover:bg-surface-subtle transition-colors cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
