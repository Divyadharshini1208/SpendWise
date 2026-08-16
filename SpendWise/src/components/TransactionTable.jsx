import React from 'react';
import { formatDateFriendly } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import { TrendingUp, TrendingDown, Edit3, Trash2, Repeat } from 'lucide-react';

export const TransactionTable = ({ 
  transactions = [], 
  onEdit, 
  onDelete 
}) => {
  if (!transactions.length) return null;

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-sm">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <th className="py-3.5 px-4">Date</th>
            <th className="py-3.5 px-4">Type</th>
            <th className="py-3.5 px-4">Category / Source</th>
            <th className="py-3.5 px-4">Description</th>
            <th className="py-3.5 px-4">Method</th>
            <th className="py-3.5 px-4 text-right">Amount</th>
            <th className="py-3.5 px-4 text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <tr key={tx.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 dark:text-slate-300">
                  {formatDateFriendly(tx.date)}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                    isIncome 
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  }`}>
                    {isIncome ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {isIncome ? 'Income' : 'Expense'}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {isIncome ? tx.source : tx.category}
                </td>
                <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                  <div className="flex items-center gap-1.5">
                    <span>{tx.description || '-'}</span>
                    {tx.isRecurring && (
                      <span className="p-0.5 text-teal-600 dark:text-teal-400" title="Recurring Payment">
                        <Repeat className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {tx.paymentMethod}
                </td>
                <td className={`py-3.5 px-4 text-right font-extrabold whitespace-nowrap ${
                  isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'
                }`}>
                  {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center gap-1">
                    {onEdit && (
                      <button
                        onClick={() => onEdit(tx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => onDelete(tx.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
