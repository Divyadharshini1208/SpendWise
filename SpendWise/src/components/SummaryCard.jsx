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
    income: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-900/50',
    expense: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/70 dark:border-rose-900/50',
    budget: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200/70 dark:border-amber-900/50',
    neutral: 'bg-teal-50 text-teal-800 dark:bg-teal-950/40 dark:text-teal-200 border-teal-200/70 dark:border-teal-900/50'
  };

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold tracking-wide uppercase text-slate-500 dark:text-zinc-500">
          {title}
        </span>
        {Icon && (
          <div className={`p-1.5 rounded-lg border ${typeBadgeColors[type] || typeBadgeColors.neutral}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight tabular-nums">
        {formatCurrency(amount)}
      </h2>

      {subtitle && (
        <p className="mt-1 text-[11px] font-medium text-slate-500 dark:text-zinc-500 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};
