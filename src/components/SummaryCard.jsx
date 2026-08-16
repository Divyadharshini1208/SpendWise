import React from 'react';
import { formatCurrency } from '../utils/formatters';

export const SummaryCard = ({
  title,
  amount,
  icon: Icon,
  subtitle,
  type = 'neutral'
}) => {
  const typeBadgeColors = {
    income: 'bg-[var(--sw-success-soft)] text-[var(--sw-success)] border-[var(--sw-success)]/20',
    expense: 'bg-[var(--sw-danger-soft)] text-[var(--sw-danger)] border-[var(--sw-danger)]/20',
    budget: 'bg-[var(--sw-warning-soft)] text-[var(--sw-warning)] border-[var(--sw-warning)]/20',
    neutral: 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] border-[var(--sw-accent)]/20'
  };

  const valueColor = {
    income: 'text-[var(--sw-success)]',
    expense: 'text-[var(--sw-danger)]',
    budget: Number(amount) < 0 ? 'text-[var(--sw-danger)]' : 'text-[var(--sw-heading)]',
    neutral: 'text-[var(--sw-heading)]'
  }[type] || 'text-[var(--sw-heading)]';

  return (
    <div className="sw-card sw-card-hover p-3.5 sm:p-4 flex flex-col min-h-[7.5rem]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase text-[var(--sw-muted)]">
          {title}
        </span>
        {Icon && (
          <div className={`p-1.5 rounded-lg border ${typeBadgeColors[type] || typeBadgeColors.neutral}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <h2 className={`text-lg sm:text-xl font-bold tracking-tight tabular-nums ${valueColor}`}>
        {formatCurrency(amount)}
      </h2>

      {subtitle && (
        <p className="mt-auto pt-1 text-[10px] sm:text-[11px] font-medium text-[var(--sw-muted)] truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};