import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { SummaryCard } from '../components/SummaryCard';
import { BudgetProgress } from '../components/BudgetProgress';
import { TransactionCard } from '../components/TransactionCard';
import { ExpenseFormModal } from '../components/ExpenseFormModal';
import { IncomeFormModal } from '../components/IncomeFormModal';
import { EmptyState } from '../components/EmptyState';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  Plus,
  ArrowRight,
  Receipt
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/formatters';

export const Dashboard = () => {
  const {
    transactions,
    totals,
    monthlyMetrics,
    budget,
    addTx,
    deleteTx,
    updateTx
  } = useData();

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const recentTransactions = transactions.slice(0, 3);

  const handleEditClick = (tx) => {
    setEditingTransaction(tx);
    if (tx.type === 'income') {
      setIsIncomeModalOpen(true);
    } else {
      setIsExpenseModalOpen(true);
    }
  };

  const handleFormSubmit = async (formData) => {
    if (editingTransaction) {
      await updateTx(editingTransaction.id, formData);
      setEditingTransaction(null);
    } else {
      await addTx(formData);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
            Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-500 mt-0.5">
            {transactions.length} transaction{transactions.length === 1 ? '' : 's'} total
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsExpenseModalOpen(true);
            }}
            className="px-3 py-2 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">Expense</span>
          </button>
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsIncomeModalOpen(true);
            }}
            className="px-3 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Income</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <SummaryCard
          title="Balance"
          amount={totals.totalBalance}
          icon={Wallet}
          type="neutral"
          subtitle="Income − expenses"
        />
        <SummaryCard
          title="Income"
          amount={totals.totalIncome}
          icon={TrendingUp}
          type="income"
          subtitle="All earnings"
        />
        <SummaryCard
          title="Expenses"
          amount={totals.totalExpenses}
          icon={TrendingDown}
          type="expense"
          subtitle="All spending"
        />
        <SummaryCard
          title="Budget left"
          amount={monthlyMetrics.remainingBudget}
          icon={PieIcon}
          type="budget"
          subtitle={budget.monthlyLimit > 0 ? `Cap ${formatCurrency(budget.monthlyLimit)}` : 'No monthly cap'}
        />
      </div>

      <BudgetProgress
        monthlyExpenses={monthlyMetrics.monthlyExpenses}
        monthlyBudget={monthlyMetrics.monthlyBudget}
      />

      <section className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Recent activity
          </h3>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="space-y-2">
            {recentTransactions.map((tx) => (
              <TransactionCard
                key={tx.id}
                transaction={tx}
                onEdit={handleEditClick}
                onDelete={deleteTx}
                compact
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Add an expense or income to get started."
          />
        )}
      </section>

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTransaction}
      />

      <IncomeFormModal
        isOpen={isIncomeModalOpen}
        onClose={() => {
          setIsIncomeModalOpen(false);
          setEditingTransaction(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTransaction}
      />
    </div>
  );
};
