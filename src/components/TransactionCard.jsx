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
    <div className={`sw-card sw-card-hover flex items-center justify-between gap-2 group ${compact ? 'p-2.5' : 'p-3'}`}>
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          isIncome
            ? 'bg-[var(--sw-success-soft)] text-[var(--sw-success)]'
            : 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)]'
        }`}>
          {isIncome ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-semibold text-[var(--sw-heading)] truncate">
              {title}
            </h4>
            {isRecurring && (
              <span className="inline-flex items-center gap-0.5 px-1 py-0.5 text-[9px] font-semibold bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] rounded">
                <Repeat className="w-2.5 h-2.5" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[var(--sw-muted)] mt-0.5 flex-wrap">
            <span className="inline-flex items-center gap-0.5 truncate">
              <Tag className="w-2.5 h-2.5 shrink-0" />
              {isIncome ? source : category}
            </span>
            {paymentMethod && (
              <>
                <span aria-hidden="true" className="text-[var(--sw-border-strong)]">·</span>
                <span className="inline-flex items-center gap-0.5 truncate">
                  <CreditCard className="w-2.5 h-2.5 shrink-0" />
                  {paymentMethod}
                </span>
              </>
            )}
            {!hideDate && date && (
              <>
                <span aria-hidden="true" className="text-[var(--sw-border-strong)]">·</span>
                <span className="truncate">{formatDateFriendly(date)}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <span className={`text-sm font-bold tabular-nums ${
          isIncome ? 'text-[var(--sw-success)]' : 'text-[var(--sw-heading)]'
        }`}>
          {isIncome ? '+' : '−'}{formatCurrency(amount)}
        </span>

        <div className="flex items-center">
          {onEdit && (
            <button
              onClick={() => onEdit(transaction)}
              className="p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-[var(--sw-accent)] hover:bg-[var(--sw-accent-soft)] transition-colors"
              title="Edit transaction"
              aria-label="Edit transaction"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(id)}
              className="p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-[var(--sw-danger)] hover:bg-[var(--sw-danger-soft)] transition-colors"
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