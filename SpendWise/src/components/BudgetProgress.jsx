import React from 'react';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { AlertTriangle, ShieldCheck, Zap, AlertCircle } from 'lucide-react';

export const BudgetProgress = ({
  monthlyExpenses = 0,
  monthlyBudget = 0,
  onEditBudget
}) => {
  const budget = Number(monthlyBudget) || 0;
  const expenses = Number(monthlyExpenses) || 0;
  const remaining = budget - expenses;
  const usagePercent = budget > 0 ? (expenses / budget) * 100 : 0;
  const boundedPercent = Math.min(Math.max(usagePercent, 0), 100);
  const hasBudget = budget > 0;

  let statusConfig = {
    label: 'On track',
    badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-900/50',
    barClass: 'bg-emerald-500',
    icon: ShieldCheck
  };

  if (usagePercent >= 100) {
    statusConfig = {
      label: 'Over budget',
      badgeClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/70 dark:border-rose-900/50',
      barClass: 'bg-rose-500',
      icon: AlertCircle
    };
  } else if (usagePercent >= 80) {
    statusConfig = {
      label: 'Near limit',
      badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200/70 dark:border-amber-900/50',
      barClass: 'bg-amber-500',
      icon: AlertTriangle
    };
  } else if (usagePercent >= 60) {
    statusConfig = {
      label: 'Moderate',
      badgeClass: 'bg-slate-100 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 border-slate-200 dark:border-zinc-700',
      barClass: 'bg-slate-500 dark:bg-zinc-400',
      icon: Zap
    };
  }

  const StatusIcon = statusConfig.icon;

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
            Monthly budget
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
              {formatCurrency(expenses)}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-500">
              / {hasBudget ? formatCurrency(budget) : 'Not set'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${statusConfig.badgeClass}`}>
            <StatusIcon className="w-3.5 h-3.5" />
            <span>{statusConfig.label}</span>
          </span>
          {onEditBudget && (
            <button
              onClick={onEditBudget}
              className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="h-2 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${statusConfig.barClass}`}
            style={{ width: `${boundedPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[11px] font-medium text-slate-500 dark:text-zinc-500">
          <span>{hasBudget ? `${formatPercentage(usagePercent, 1)} used` : 'Set a monthly cap in Profile'}</span>
          <span className={remaining < 0 ? 'text-rose-600 dark:text-rose-400 font-semibold' : ''}>
            {hasBudget
              ? (remaining >= 0 ? `${formatCurrency(remaining)} left` : `${formatCurrency(Math.abs(remaining))} over`)
              : ''}
          </span>
        </div>
      </div>
    </div>
  );
};
