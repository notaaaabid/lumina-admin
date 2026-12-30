import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-danger-light text-danger-text border border-danger-border',
          btnClass: 'ref-btn-danger',
        };
      case 'warning':
        return {
          iconBg: 'bg-warning-light text-warning-text border border-warning-border',
          btnClass: 'ref-btn-primary',
        };
      case 'primary':
      default:
        return {
          iconBg: 'bg-success-light text-success-text border border-success-border',
          btnClass: 'ref-btn-primary',
        };
    }
  };

  const style = getVariantStyles();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/30 backdrop-blur-xs transition-opacity duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-surface rounded-[24px] border border-border-subtle max-w-md w-full p-6 shadow-[var(--shadow-elevated)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${style.iconBg}`}>
            <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close modal"
            className="text-text-muted hover:text-ink p-2 rounded-full hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-medium text-ink tracking-tight">{title}</h3>
          <p className="text-sm text-text-muted mt-1.5 leading-relaxed font-normal">
            {message}
          </p>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="ref-btn-secondary px-5 py-2.5 text-sm"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 text-sm flex items-center gap-2 ${style.btnClass}`}
          >
            {isLoading ? 'Working...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
