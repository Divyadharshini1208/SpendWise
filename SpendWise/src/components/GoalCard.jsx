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
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4 hover:border-teal-500/30 transition-all group">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{name}</h4>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{category || 'General Goal'}</span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button 
              onClick={() => onEdit(goal)} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" 
              title="Edit Goal"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button 
              onClick={() => onDelete(id)} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors" 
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
          <span className="text-teal-600 dark:text-teal-400 font-extrabold text-sm">
            {formatCurrency(current)}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Target: {formatCurrency(target)}
          </span>
        </div>

        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full transition-all duration-500"
            style={{ width: `${boundedPercent}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>{formatPercentage(progressPercent, 0)} completed</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {targetDate ? formatDateFriendly(targetDate) : 'No deadline'}
          </span>
        </div>
      </div>

      {/* Quick Add Contribution Form */}
      {showContribInput ? (
        <form onSubmit={handleContribSubmit} className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <input
            type="number"
            value={contribAmount}
            onChange={(e) => setContribAmount(e.target.value)}
            placeholder="Amount to add"
            autoFocus
            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 text-xs font-bold bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setShowContribInput(false)}
            className="px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          onClick={() => setShowContribInput(true)}
          className="w-full py-2 rounded-xl border border-teal-500/20 bg-teal-500/5 hover:bg-teal-500/10 text-teal-600 dark:text-teal-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Savings Contribution</span>
        </button>
      )}
    </div>
  );
};
