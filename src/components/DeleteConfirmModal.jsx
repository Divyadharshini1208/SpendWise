import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { LoadingSpinner } from './Loading';

export const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, title = 'Delete transaction?', description = 'This transaction will be permanently removed.', isDeleting = false }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div
        className="relative w-[calc(100vw-1.5rem)] sm:w-full max-w-sm sm:max-w-md overflow-hidden bg-[var(--sw-surface)] border border-[var(--sw-border)] rounded-2xl shadow-2xl shadow-black/40 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-[var(--sw-accent)] hover:bg-[var(--sw-accent-soft)] transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-[var(--sw-danger-soft)] text-[var(--sw-danger)] flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--sw-heading)]">{title}</h3>
              <p className="text-xs text-[var(--sw-muted)] mt-1">{description}</p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--sw-muted)] hover:bg-[var(--sw-accent-soft)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--sw-danger)] hover:bg-rose-600 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-60"
            >
              {isDeleting ? <LoadingSpinner size="sm" /> : null}
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};