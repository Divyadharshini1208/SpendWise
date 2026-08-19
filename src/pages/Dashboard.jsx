import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { SummaryCard } from '../components/SummaryCard';
import { BudgetProgress } from '../components/BudgetProgress';
import { TransactionCard } from '../components/TransactionCard';
import { ExpenseFormModal } from '../components/ExpenseFormModal';
import { IncomeFormModal } from '../components/IncomeFormModal';
import { EmptyState } from '../components/EmptyState';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  Plus,
  ArrowRight,
  Receipt,
  Banknote,
  Landmark
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../utils/formatters';

export const Dashboard = () => {
  const { currentUser } = useAuth();
  const {
    transactions,
    dashboardMetrics,
    monthlyMetrics,
    budget,
    addTx,
    deleteTx,
    updateTx
  } = useData();

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const recentTransactions = transactions.slice(0, 3);
  const firstName = currentUser?.name?.split(' ')[0] || 'there';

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

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteTx(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Welcome header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--sw-heading)] tracking-tight">
            Welcome back, <span className="text-[var(--sw-accent)]">{firstName}</span>
          </h2>
          <p className="text-xs text-[var(--sw-muted)] mt-1">
            {transactions.length} transaction{transactions.length === 1 ? '' : 's'} · Here's your financial overview
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsExpenseModalOpen(true);
            }}
            className="sw-btn-primary px-3 py-2 text-xs shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="hidden sm:inline">Expense</span>
          </button>
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsIncomeModalOpen(true);
            }}
            className="px-3 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors inline-flex items-center gap-1 shadow-sm shadow-emerald-600/20"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="hidden sm:inline">Income</span>
          </button>
        </div>
      </div>

      {/* Financial summary cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        <SummaryCard
          title="Total Balance"
          amount={dashboardMetrics.totalBalance}
          icon={Wallet}
          type="neutral"
          subtitle="Cash + Bank balance"
        />
        <SummaryCard
          title="Income"
          amount={dashboardMetrics.totalIncome}
          icon={TrendingUp}
          type="income"
          subtitle="All earnings"
        />
        <SummaryCard
          title="Expenses"
          amount={dashboardMetrics.totalExpenses}
          icon={TrendingDown}
          type="expense"
          subtitle="All spending"
        />
        <SummaryCard
          title="Budget Left"
          amount={dashboardMetrics.budgetLeft}
          icon={PieIcon}
          type="budget"
          subtitle={budget.monthlyLimit > 0 ? `Cap ${formatCurrency(budget.monthlyLimit)}` : 'No monthly cap'}
        />
        <SummaryCard
          title="Cash Balance"
          amount={dashboardMetrics.cashBalance}
          icon={Banknote}
          type="neutral"
          subtitle="Cash income − cash expenses"
        />
        <SummaryCard
          title="Bank Balance"
          amount={dashboardMetrics.bankBalance}
          icon={Landmark}
          type="neutral"
          subtitle="Bank income − bank expenses"
        />
      </div>

      <BudgetProgress
        monthlyExpenses={monthlyMetrics.monthlyExpenses}
        monthlyBudget={monthlyMetrics.monthlyBudget}
      />

      {/* Recent activity */}
      <section className="sw-card p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="sw-section-title">
            Recent Activity
          </h3>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>View All Transactions</span>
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
                onDelete={setDeleteTarget}
                compact
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            description="Start tracking your spending today."
            actionLabel="Add Expense"
            onAction={() => {
              setEditingTransaction(null);
              setIsExpenseModalOpen(true);
            }}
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

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete transaction?"
        description="This transaction will be permanently removed."
        isDeleting={isDeleting}
      />
    </div>
  );
};