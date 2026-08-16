import React, { useState } from 'react';
import { formatCurrency, formatPercentage } from '../utils/formatters';
import { formatDateFriendly } from '../utils/dateUtils';
import { Target, Calendar, PlusCircle, Edit3, Trash2 } from 'lucide-react';

export const GoalCard = ({ 
  goal, 
  onContribute, 
  onEdit, 
  onDelete 
}) => {
  const { id, name, targetAmount, currentAmount, targetDate, category } = goal;
  const target = Number(targetAmount) || 0;
  const current = Number(currentAmount) || 0;
  const progressPercent = target > 0 ? (current / target) * 100 : 0;
  const boundedPercent = Math.min(Math.max(progressPercent, 0), 100);

  const [contribAmount, setContribAmount] = useState('');
  const [showContribInput, setShowContribInput] = useState(false);

  const handleContribSubmit = (e) => {
    e.preventDefault();
    const val = Number(contribAmount);
    if (!isNaN(val) && val > 0 && onContribute) {
      onContribute(id, current + val);
      setContribAmount('');
      setShowContribInput(false);
    }
  };

  return (
    <div className="sw-card sw-card-hover p-5 rounded-2xl space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="sw-icon-box w-10 h-10">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[var(--sw-heading)]">{name}</h4>
            <span className="text-xs font-semibold text-[var(--sw-muted)]">{category || 'General Goal'}</span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button 
              onClick={() => onEdit(goal)} 
              className="p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-[var(--sw-accent)] hover:bg-[var(--sw-accent-soft)] transition-colors" 
              title="Edit Goal"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button 
              onClick={() => onDelete(id)} 
              className="p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors" 
              title="Delete Goal"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-baseline text-xs font-semibold">
          <span className="text-[var(--sw-accent)] font-extrabold text-sm">
            {formatCurrency(current)}
          </span>
          <span className="text-[var(--sw-muted)]">
            Target: {formatCurrency(target)}
          </span>
        </div>

        <div className="h-2.5 w-full bg-[var(--sw-accent-soft)] dark:bg-violet-900/40 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[var(--sw-accent)] to-[var(--sw-accent-hover)] rounded-full transition-all duration-500"
            style={{ width: `${boundedPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-xs font-medium text-[var(--sw-muted)]">
          <span>{formatPercentage(progressPercent, 0)} completed</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {targetDate ? formatDateFriendly(targetDate) : 'No deadline'}
          </span>
        </div>
      </div>

      {/* Quick Add Contribution Form */}
      {showContribInput ? (
        <form onSubmit={handleContribSubmit} className="flex items-center gap-2 pt-2 border-t border-[var(--sw-border)]">
          <input
            type="number"
            value={contribAmount}
            onChange={(e) => setContribAmount(e.target.value)}
            placeholder="Amount to add"
            autoFocus
            className="flex-1 px-3 py-1.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-xs font-semibold text-[var(--sw-text)] focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)]"
          />
          <button
            type="submit"
            className="sw-btn-primary px-3 py-1.5 text-xs"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setShowContribInput(false)}
            className="px-2 py-1.5 text-xs font-semibold text-[var(--sw-muted)] hover:text-[var(--sw-heading)]"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          onClick={() => setShowContribInput(true)}
          className="w-full py-2 rounded-xl border border-[var(--sw-accent)]/20 bg-[var(--sw-accent-soft)]/40 hover:bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Savings Contribution</span>
        </button>
      )}
    </div>
  );
};