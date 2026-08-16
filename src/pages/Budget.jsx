import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { BudgetProgress } from '../components/BudgetProgress';
import { Modal } from '../components/Modal';
import { TransactionCard } from '../components/TransactionCard';
import { formatCurrency } from '../utils/formatters';
import { Wallet, Settings2, Repeat } from 'lucide-react';

export const Budget = ({ embedded = false }) => {
  const { budget, updateBudget, monthlyMetrics, transactions } = useData();
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newBudgetInput, setNewBudgetInput] = useState(budget.monthlyLimit ?? 0);

  const recurringExpenses = transactions.filter((t) => t.isRecurring && t.type === 'expense');

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const val = Number(newBudgetInput);
    if (!isNaN(val) && val >= 0) {
      await updateBudget(val);
      setIsBudgetModalOpen(false);
    }
  };

  return (
    <div className={`space-y-4 animate-fade-in ${embedded ? '' : 'pb-10'}`}>
      {!embedded && (
        <div className="sw-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="sw-icon-box w-10 h-10">
                <Wallet className="w-5 h-5" />
              </div>
              <h2 className="sw-page-title">Monthly Budget</h2>
            </div>
            <p className="text-xs text-[var(--sw-muted)] mt-1">
              Set and track your monthly spending cap
            </p>
          </div>
          <button
            onClick={() => {
              setNewBudgetInput(budget.monthlyLimit ?? 0);
              setIsBudgetModalOpen(true);
            }}
            className="sw-btn-primary px-4 py-2.5 text-xs"
          >
            <Settings2 className="w-4 h-4" />
            Configure Budget
          </button>
        </div>
      )}

      {embedded && (
        <div className="flex items-center justify-between gap-3">
          <h3 className="sw-section-title">Monthly Budget</h3>
          <button
            onClick={() => {
              setNewBudgetInput(budget.monthlyLimit ?? 0);
              setIsBudgetModalOpen(true);
            }}
            className="text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline inline-flex items-center gap-1 transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Configure
          </button>
        </div>
      )}

      <BudgetProgress
        monthlyExpenses={monthlyMetrics.monthlyExpenses}
        monthlyBudget={budget.monthlyLimit}
        onEditBudget={() => {
          setNewBudgetInput(budget.monthlyLimit ?? 0);
          setIsBudgetModalOpen(true);
        }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sw-card p-4">
          <span className="text-[10px] font-bold uppercase text-[var(--sw-muted)]">Monthly Allocation</span>
          <p className="text-xl font-bold text-[var(--sw-heading)] mt-1">
            {budget.monthlyLimit > 0 ? formatCurrency(budget.monthlyLimit) : 'Not Set'}
          </p>
        </div>
        <div className="sw-card p-4">
          <span className="text-[10px] font-bold uppercase text-[var(--sw-muted)]">Spent This Month</span>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
            {formatCurrency(monthlyMetrics.monthlyExpenses)}
          </p>
        </div>
        <div className="sw-card p-4">
          <span className="text-[10px] font-bold uppercase text-[var(--sw-muted)]">Remaining</span>
          <p className={`text-xl font-bold mt-1 ${monthlyMetrics.remainingBudget < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {formatCurrency(monthlyMetrics.remainingBudget)}
          </p>
        </div>
      </div>

      <div className="sw-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="sw-icon-box w-9 h-9">
            <Repeat className="w-4 h-4" />
          </div>
          <h3 className="sw-section-title">Recurring Expenses</h3>
        </div>
        {recurringExpenses.length > 0 ? (
          <div className="space-y-2">
            {recurringExpenses.map((tx) => (
              <TransactionCard key={tx.id} transaction={tx} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--sw-muted)] py-3 text-center">
            No recurring expenses yet. Mark an expense as recurring when adding it.
          </p>
        )}
      </div>

      <Modal isOpen={isBudgetModalOpen} onClose={() => setIsBudgetModalOpen(false)} title="Set Monthly Budget">
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Monthly Budget Cap (₹)
            </label>
            <input
              type="number"
              value={newBudgetInput}
              onChange={(e) => setNewBudgetInput(e.target.value)}
              placeholder="e.g. 15000"
              required
              min="0"
              className="sw-input text-base font-semibold"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setIsBudgetModalOpen(false)} className="px-4 py-2 text-xs font-semibold text-[var(--sw-muted)] rounded-xl hover:bg-[var(--sw-accent-soft)] transition-colors">
              Cancel
            </button>
            <button type="submit" className="sw-btn-primary px-5 py-2.5 text-xs">
              Save Budget
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const ProfileBudget = () => <Budget embedded />;