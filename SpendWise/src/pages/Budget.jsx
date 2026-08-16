import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { BudgetProgress } from '../components/BudgetProgress';
import { Modal } from '../components/Modal';
import { TransactionCard } from '../components/TransactionCard';
import { formatCurrency } from '../utils/formatters';
import { Wallet, Settings2, Repeat } from 'lucide-react';

export const Budget = () => {
  const { budget, updateBudget, monthlyMetrics, transactions } = useData();

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newBudgetInput, setNewBudgetInput] = useState(budget.monthlyLimit ?? 0);

  // Filter recurring expenses
  const recurringExpenses = transactions.filter(t => t.isRecurring && t.type === 'expense');

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const val = Number(newBudgetInput);
    if (!isNaN(val) && val >= 0) {
      await updateBudget(val);
      setIsBudgetModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Wallet className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Monthly Spending Budget</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Set and manage your monthly spending cap to maintain healthy financial habits.
          </p>
        </div>

        <button
          onClick={() => {
            setNewBudgetInput(budget.monthlyLimit ?? 0);
            setIsBudgetModalOpen(true);
          }}
          className="px-4 py-2.5 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-md shadow-amber-600/20 transition-all flex items-center gap-1.5 shrink-0"
        >
          <Settings2 className="w-4 h-4" />
          <span>Configure Budget Cap</span>
        </button>
      </div>

      {/* Main Budget Meter */}
      <BudgetProgress
        monthlyExpenses={monthlyMetrics.monthlyExpenses}
        monthlyBudget={budget.monthlyLimit}
      />

      {/* Budget Breakdown & Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Monthly Allocation</span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {budget.monthlyLimit > 0 ? formatCurrency(budget.monthlyLimit) : 'Not Set'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Your target monthly spending limit</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Total Spent This Month</span>
          <p className="text-2xl font-extrabold text-rose-600 dark:text-rose-400 mt-1">
            {formatCurrency(monthlyMetrics.monthlyExpenses)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Sum of current month's expenses</p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <span className="text-xs font-bold uppercase text-slate-400">Remaining Cushion</span>
          <p className={`text-2xl font-extrabold mt-1 ${monthlyMetrics.remainingBudget < 0 ? 'text-rose-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {formatCurrency(monthlyMetrics.remainingBudget)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Amount left to spend before month end</p>
        </div>
      </div>

      {/* Recurring Expenses Section (Requirement 12) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Repeat className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Upcoming & Recurring Subscriptions
            </h3>
            <p className="text-xs text-slate-500">Rent, subscriptions, internet bills, and membership fees</p>
          </div>
        </div>

        {recurringExpenses.length > 0 ? (
          <div className="space-y-2.5">
            {recurringExpenses.map(tx => (
              <TransactionCard key={tx.id} transaction={tx} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-medium py-4 text-center">
            No recurring expenses marked. When adding an expense, toggle "Mark as Recurring Expense" to list them here.
          </p>
        )}
      </div>

      {/* Configure Budget Modal */}
      <Modal 
        isOpen={isBudgetModalOpen} 
        onClose={() => setIsBudgetModalOpen(false)} 
        title="Set Monthly Spending Budget"
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Monthly Budget Cap *
            </label>
            <input
              type="number"
              value={newBudgetInput}
              onChange={(e) => setNewBudgetInput(e.target.value)}
              placeholder="e.g. 15000"
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-base font-bold focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsBudgetModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-md"
            >
              Save Budget Limit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
