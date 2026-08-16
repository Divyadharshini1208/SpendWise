import React from 'react';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { AlertTriangle, ShieldCheck, AlertCircle } from 'lucide-react';

export const BudgetProgress = ({
  monthlyExpenses = 0,
  monthlyBudget = 0,
  onEditBudget
}) => {
  const budget = Number(monthlyBudget) || 0;
  const expenses = Number(monthlyExpenses) || 0;
  const remaining = budget - expenses;
  const usagePercent = budget > 0 ? (expenses / budget) * 100 : 0;
  const displayPercent = Math.min(Math.max(usagePercent, 0), 100);
  const hasBudget = budget > 0;
  const isOver = hasBudget && remaining < 0;

  let statusConfig = {
    label: 'On track',
    badgeClass: 'bg-[var(--sw-success-soft)] text-[var(--sw-success)] border-[var(--sw-success)]/20',
    barClass: 'bg-[var(--sw-accent)]',
    icon: ShieldCheck
  };

  if (isOver) {
    statusConfig = {
      label: 'Over budget',
      badgeClass: 'bg-[var(--sw-danger-soft)] text-[var(--sw-danger)] border-[var(--sw-danger)]/20',
      barClass: 'bg-[var(--sw-danger)]',
      icon: AlertCircle
    };
  } else if (usagePercent >= 80) {
    statusConfig = {
      label: 'Near limit',
      badgeClass: 'bg-[var(--sw-warning-soft)] text-[var(--sw-warning)] border-[var(--sw-warning)]/20',
      barClass: 'bg-[var(--sw-warning)]',
      icon: AlertTriangle
    };
  }

  const StatusIcon = statusConfig.icon;

  return (
    <div className="sw-card sw-card-hover p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--sw-muted)]">
            Monthly Budget
          </span>
          <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
            <span className="text-lg sm:text-xl font-bold text-[var(--sw-heading)] tabular-nums">
              {formatCurrency(expenses)}
            </span>
            <span className="text-xs font-medium text-[var(--sw-muted)]">
              / {hasBudget ? formatCurrency(budget) : 'Not set'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasBudget && (
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${statusConfig.badgeClass}`}>
              <StatusIcon className="w-3 h-3" />
              <span>{statusConfig.label}</span>
            </span>
          )}
          {onEditBudget && (
            <button
              onClick={onEditBudget}
              className="text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline transition-colors"
            >
              Edit
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="h-2 w-full bg-[var(--sw-accent-soft)] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${statusConfig.barClass}`}
            style={{ width: `${displayPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[11px] font-medium text-[var(--sw-muted)]">
          <span>
            {hasBudget ? `${formatPercentage(usagePercent, 1)} used` : 'Set your budget in Profile'}
          </span>
          {hasBudget && (
            <span className={isOver ? 'text-[var(--sw-danger)] font-semibold inline-flex items-center gap-1' : ''}>
              {isOver && <AlertCircle className="w-3 h-3" />}
              {remaining >= 0 ? `${formatCurrency(remaining)} remaining` : `Over budget by ${formatCurrency(Math.abs(remaining))}`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};