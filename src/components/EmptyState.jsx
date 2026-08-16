import React from 'react';
import { FolderOpen } from 'lucide-react';

export const EmptyState = ({ 
  icon: Icon = FolderOpen, 
  title = 'Nothing here yet', 
  description = 'There are no records to display at the moment.', 
  actionLabel, 
  onAction 
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-[var(--sw-surface)] border border-dashed border-[var(--sw-border-strong)]">
      <div className="w-14 h-14 rounded-2xl bg-[var(--sw-accent-soft)] flex items-center justify-center text-[var(--sw-accent)] mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--sw-heading)] mb-1">{title}</h3>
      <p className="text-sm text-[var(--sw-muted)] max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="sw-btn-primary px-4 py-2 text-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};