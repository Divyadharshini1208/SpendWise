import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Full-width account menu row for Profile → My Account.
 */
export const AccountMenuCard = ({
  to,
  onClick,
  icon: Icon,
  title,
  description,
  actionLabel = 'Manage',
  variant = 'default'
}) => {
  const baseClass =
    'group flex items-center gap-3.5 w-full p-3.5 sm:p-4 rounded-xl bg-[var(--sw-surface)] border border-[var(--sw-border)] shadow-sm hover:shadow-md hover:bg-[var(--sw-accent-soft)]/70 hover:border-[var(--sw-border-strong)] active:bg-[var(--sw-accent-soft)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sw-bg)] text-left';

  const dangerClass =
    'group flex items-center gap-3.5 w-full p-3.5 sm:p-4 rounded-xl bg-[var(--sw-surface)] border border-rose-100 dark:border-rose-900/40 shadow-sm hover:bg-rose-50/80 dark:hover:bg-rose-950/20 hover:border-rose-200 dark:hover:border-rose-800/50 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 text-left';

  const className = variant === 'danger' ? dangerClass : baseClass;

  const content = (
    <>
      <span
        className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-200 ${
          variant === 'danger'
            ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 group-hover:bg-rose-100 dark:group-hover:bg-rose-950/60'
            : 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] group-hover:bg-[var(--sw-accent-muted)] group-hover:text-[var(--sw-accent-hover)] group-active:bg-[var(--sw-accent)] group-active:text-white'
        }`}
      >
        <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
      </span>

      <span className="flex-1 min-w-0">
        <span
          className={`block text-sm font-bold leading-tight ${
            variant === 'danger'
              ? 'text-rose-700 dark:text-rose-300'
              : 'text-[var(--sw-heading)]'
          }`}
        >
          {title}
        </span>
        {description && (
          <span className="block text-xs text-[var(--sw-muted)] mt-0.5 leading-snug">
            {description}
          </span>
        )}
      </span>

      <span
        className={`shrink-0 flex items-center gap-0.5 text-xs font-semibold transition-colors ${
          variant === 'danger'
            ? 'text-rose-500 dark:text-rose-400'
            : 'text-[var(--sw-accent)] group-hover:text-[var(--sw-accent-hover)]'
        }`}
      >
        <span className="hidden sm:inline text-[var(--sw-muted)] group-hover:text-[var(--sw-accent)] transition-colors">{actionLabel}</span>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" />
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }

  return (
    <Link to={to} className={className}>
      {content}
    </Link>
  );
};