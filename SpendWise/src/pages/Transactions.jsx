import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { TransactionCard } from '../components/TransactionCard';
import { TransactionTable } from '../components/TransactionTable';
import { ExpenseFormModal } from '../components/ExpenseFormModal';
import { IncomeFormModal } from '../components/IncomeFormModal';
import { EmptyState } from '../components/EmptyState';
import { PREDEFINED_CATEGORIES, PAYMENT_METHODS } from '../utils/demoData';
import { groupTransactionsByDate } from '../utils/dateUtils';
import {
  ArrowLeftRight,
  Search,
  List,
  Table as TableIcon,
  Plus
} from 'lucide-react';

export const Transactions = () => {
  const { transactions, addTx, updateTx, deleteTx } = useData();

  const [viewMode, setViewMode] = useState('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  let filtered = transactions.filter((tx) => {
    if (typeFilter !== 'All' && tx.type !== typeFilter) return false;

    const searchLower = searchQuery.toLowerCase();
    const descMatch = (tx.description || '').toLowerCase().includes(searchLower);
    const catMatch = (tx.category || tx.source || '').toLowerCase().includes(searchLower);
    if (searchQuery && !descMatch && !catMatch) return false;

    if (categoryFilter !== 'All') {
      const txCat = tx.category || tx.source;
      if (txCat !== categoryFilter) return false;
    }

    if (methodFilter !== 'All' && tx.paymentMethod !== methodFilter) return false;
    if (startDate && tx.date < startDate) return false;
    if (endDate && tx.date > endDate) return false;

    return true;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.date) - new Date(a.date);
    if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'highest') return Number(b.amount) - Number(a.amount);
    if (sortBy === 'lowest') return Number(a.amount) - Number(b.amount);
    return 0;
  });

  const grouped = groupTransactionsByDate(filtered);

  const handleEditClick = (tx) => {
    setEditingTx(tx);
    if (tx.type === 'income') {
      setIsIncomeModalOpen(true);
    } else {
      setIsExpenseModalOpen(true);
    }
  };

  const handleFormSubmit = async (formData) => {
    if (editingTx) {
      await updateTx(editingTx.id, formData);
      setEditingTx(null);
    } else {
      await addTx(formData);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">All transactions</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">
            Grouped by date · newest first
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-zinc-800 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-900 text-teal-800 dark:text-teal-200 shadow-sm'
                  : 'text-slate-400'
              }`}
              title="Table view"
              aria-label="Table view"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-zinc-900 text-teal-800 dark:text-teal-200 shadow-sm'
                  : 'text-slate-400'
              }`}
              title="Grouped list view"
              aria-label="Grouped list view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              setEditingTx(null);
              setIsExpenseModalOpen(true);
            }}
            className="px-3 py-2 text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description or category..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-xs font-medium text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-600/40"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl self-start">
            {['All', 'income', 'expense'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-white dark:bg-zinc-900 text-teal-800 dark:text-teal-200 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-xs font-semibold text-slate-800 dark:text-zinc-200"
            >
              <option value="All">All Categories</option>
              {PREDEFINED_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Payment</label>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-xs font-semibold text-slate-800 dark:text-zinc-200"
            >
              <option value="All">All Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-xs font-semibold text-slate-800 dark:text-zinc-200"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

          <div className="flex gap-1.5">
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">From</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-[11px] font-medium text-slate-800 dark:text-zinc-200"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">To</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-[11px] font-medium text-slate-800 dark:text-zinc-200"
              />
            </div>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        viewMode === 'table' ? (
          <TransactionTable
            transactions={filtered}
            onEdit={handleEditClick}
            onDelete={deleteTx}
          />
        ) : (
          <div className="space-y-5">
            {grouped.map((group) => (
              <section key={group.dateKey} className="space-y-2">
                <h3 className="sticky top-14 z-10 px-1 py-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500 bg-[#f7f8fa]/90 dark:bg-[#0c0e12]/90 backdrop-blur-sm">
                  {group.label}
                </h3>
                <div className="space-y-2">
                  {group.transactions.map((tx) => (
                    <TransactionCard
                      key={tx.id}
                      transaction={tx}
                      onEdit={handleEditClick}
                      onDelete={deleteTx}
                      hideDate
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )
      ) : (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions found"
          description="Try adjusting your filters or date range."
        />
      )}

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTx}
      />

      <IncomeFormModal
        isOpen={isIncomeModalOpen}
        onClose={() => {
          setIsIncomeModalOpen(false);
          setEditingTx(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTx}
      />
    </div>
  );
};
