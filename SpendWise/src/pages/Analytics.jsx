import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { CategoryChart } from '../components/CategoryChart';
import { calculateCategoryBreakdown } from '../utils/calculations';
import { getMonthKey, getMonthTitle } from '../utils/dateUtils';
import { formatCurrency } from '../utils/formatters';
import { PieChart as PieIcon, Calendar } from 'lucide-react';

export const Analytics = () => {
  const { transactions } = useData();

  const [selectedMonthKey, setSelectedMonthKey] = useState(getMonthKey());

  // Build last 12 months for the selector
  const monthOptions = [];
  const today = new Date();
  for (let i = 0; i < 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = getMonthKey(d);
    monthOptions.push({ key, label: getMonthTitle(key) });
  }

  // Only expenses for the selected month, grouped by category
  const categoryData = calculateCategoryBreakdown(transactions, selectedMonthKey);
  const totalExpenses = categoryData.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <PieIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Expense Breakdown</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Category-wise expense breakdown for the selected month.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-2xl border border-slate-200 dark:border-slate-800">
          <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedMonthKey}
            onChange={(e) => setSelectedMonthKey(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 border-0 focus:ring-0 cursor-pointer"
          >
            {monthOptions.map(m => (
              <option key={m.key} value={m.key}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart + Category List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            {getMonthTitle(selectedMonthKey)}
          </h3>
          <CategoryChart data={categoryData} />
        </div>

        {/* Category breakdown list */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Category Totals
          </h3>

          {categoryData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-xs text-slate-400 font-medium">
              No expenses recorded for {getMonthTitle(selectedMonthKey)}.
            </div>
          ) : (
            <div className="space-y-3">
              {categoryData.map((cat, idx) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(cat.amount)}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${cat.percentage}%`,
                        backgroundColor: CHART_COLORS[idx % CHART_COLORS.length]
                      }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 text-right">{cat.percentage}% of total</p>
                </div>
              ))}

              {/* Total row */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Expenses</span>
                <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">{formatCurrency(totalExpenses)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CHART_COLORS = [
  '#6366F1',
  '#EC4899',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#3B82F6',
  '#EF4444',
  '#14B8A6',
  '#84CC16',
  '#64748B'
];
