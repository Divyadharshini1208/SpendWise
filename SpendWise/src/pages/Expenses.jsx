import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { TransactionCard } from '../components/TransactionCard';
import { ExpenseFormModal } from '../components/ExpenseFormModal';
import { EmptyState } from '../components/EmptyState';
import { PREDEFINED_CATEGORIES, PAYMENT_METHODS } from '../utils/demoData';
import { formatCurrency } from '../utils/formatters';
import { TrendingDown, Plus, Filter, Search } from 'lucide-react';

export const Expenses = () => {
  const { transactions, addTx, updateTx, deleteTx } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMethod, setSelectedMethod] = useState('All');

  const expensesOnly = transactions.filter(t => t.type === 'expense');

  // Filtered expenses
  const filteredExpenses = expensesOnly.filter(tx => {
    const matchesSearch = (tx.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (tx.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || tx.category === selectedCategory;
    const matchesMethod = selectedMethod === 'All' || tx.paymentMethod === selectedMethod;
    return matchesSearch && matchesCat && matchesMethod;
  });

  const totalExpenseAmount = expensesOnly.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const handleEdit = (tx) => {
    setEditingExpense(tx);
    setIsModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    if (editingExpense) {
      await updateTx(editingExpense.id, formData);
      setEditingExpense(null);
    } else {
      await addTx(formData);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Expense Management</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track, categorize, and control your spending habits.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Expense</span>
            <p className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
              {formatCurrency(totalExpenseAmount)}
            </p>
          </div>

          <button
            onClick={() => {
              setEditingExpense(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md shadow-rose-600/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search expenses by note or category..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="All">All Categories</option>
            {PREDEFINED_CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Payment Method filter */}
          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="All">All Payment Methods</option>
            {PAYMENT_METHODS.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Expenses List */}
      <div className="space-y-3">
        {filteredExpenses.length > 0 ? (
          filteredExpenses.map((tx) => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onEdit={handleEdit}
              onDelete={deleteTx}
            />
          ))
        ) : (
          <EmptyState
            icon={TrendingDown}
            title="No expense records found"
            description="No expenses match your search or filter criteria. Click below to add a new expense."
            actionLabel="Add Expense"
            onAction={() => {
              setEditingExpense(null);
              setIsModalOpen(true);
            }}
          />
        )}
      </div>

      {/* Expense Modal */}
      <ExpenseFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingExpense}
      />
    </div>
  );
};
