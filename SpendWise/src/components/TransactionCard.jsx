import React from 'react';
import { formatDateFriendly } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import {
  TrendingUp,
  TrendingDown,
  Tag,
  CreditCard,
  Repeat,
  Edit3,
  Trash2
} from 'lucide-react';

export const TransactionCard = ({
  transaction,
  onEdit,
  onDelete,
  hideDate = false,
  compact = false
}) => {
  const { id, type, amount, category, source, description, date, paymentMethod, isRecurring } = transaction;
  const isIncome = type === 'income';
  const title = description || (isIncome ? source : category) || 'Transaction';

  return (
    <div className={`rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3 group ${compact ? 'p-3' : 'p-3.5'}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
          isIncome
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
        }`}>
          {isIncome ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
              {title}
            </h4>
            {isRecurring && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 rounded-md">
                <Repeat className="w-2.5 h-2.5" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5 flex-wrap">
            <span className="inline-flex items-center gap-1 truncate">
              <Tag className="w-3 h-3" />
              {isIncome ? source : category}
            </span>
            {!compact && paymentMethod && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CreditCard className="w-3 h-3" />
                  {paymentMethod}
                </span>
              </>
            )}
            {!hideDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>{formatDateFriendly(date)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-sm font-bold tabular-nums ${
          isIncome ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-900 dark:text-zinc-100'
        }`}>
          {isIncome ? '+' : '−'}{formatCurrency(amount)}
        </span>

        <div className="flex items-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={() => onEdit(transaction)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
              title="Edit transaction"
              aria-label="Edit transaction"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              title="Delete transaction"
              aria-label="Delete transaction"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
