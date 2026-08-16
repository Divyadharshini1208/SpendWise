import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { TransactionCard } from '../components/TransactionCard';
import { ExpenseFormModal } from '../components/ExpenseFormModal';
import { IncomeFormModal } from '../components/IncomeFormModal';
import { EmptyState } from '../components/EmptyState';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { PREDEFINED_CATEGORIES, PAYMENT_METHODS } from '../utils/demoData';
import { groupTransactionsByDate } from '../utils/dateUtils';
import { ArrowLeftRight, Search, Plus } from 'lucide-react';

export const Transactions = () => {
  const { transactions, addTx, updateTx, deleteTx } = useData();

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
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  if (sortBy === 'oldest') {
    filtered = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sortBy === 'highest') {
    filtered = [...filtered].sort((a, b) => Number(b.amount) - Number(a.amount));
  } else if (sortBy === 'lowest') {
    filtered = [...filtered].sort((a, b) => Number(a.amount) - Number(b.amount));
  }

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
      <div className="sw-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="sw-icon-box w-9 h-9">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <h2 className="sw-page-title">All Transactions</h2>
          </div>
          <p className="text-xs text-[var(--sw-muted)] mt-1">
            Grouped by date · newest first
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTx(null);
            setIsExpenseModalOpen(true);
          }}
          className="sw-btn-primary px-3 py-2 text-xs"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          Add Expense
        </button>
      </div>

      <div className="sw-card p-3 space-y-2.5">
        <div className="flex flex-col lg:flex-row gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--sw-faint)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description or category..."
              className="sw-input pl-9 text-xs py-2"
            />
          </div>
          <div className="flex items-center gap-0.5 bg-[var(--sw-accent-soft)] p-0.5 rounded-xl self-start shrink-0">
            {['All', 'income', 'expense'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-white dark:bg-violet-800 text-[var(--sw-accent)] dark:text-violet-200 shadow-sm'
                    : 'text-[var(--sw-muted)] hover:text-[var(--sw-accent)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-[var(--sw-border)]">
          <div>
            <label className="block text-[10px] font-bold text-[var(--sw-faint)] uppercase mb-0.5">Category</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="sw-input text-xs py-1.5">
              <option value="All">All</option>
              {PREDEFINED_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--sw-faint)] uppercase mb-0.5">Payment</label>
            <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="sw-input text-xs py-1.5">
              <option value="All">All</option>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--sw-faint)] uppercase mb-0.5">Sort</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sw-input text-xs py-1.5">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="highest">Highest</option>
              <option value="lowest">Lowest</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--sw-faint)] uppercase mb-0.5">From</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="sw-input text-[11px] py-1.5" />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-[var(--sw-faint)] uppercase mb-0.5">To</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="sw-input text-[11px] py-1.5" />
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-4">
          {grouped.map((group) => (
            <section key={group.dateKey} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 px-1 pb-1 border-b border-[var(--sw-border-strong)]">
                <h3 className="text-sm font-bold text-[var(--sw-heading)]">
                  {group.label}
                </h3>
                <span className="text-xs font-medium text-[var(--sw-muted)] shrink-0">
                  {group.transactions.length} transaction{group.transactions.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="space-y-2">
                {group.transactions.map((tx) => (
                  <TransactionCard
                    key={tx.id}
                    transaction={tx}
                    onEdit={handleEditClick}
                    onDelete={setDeleteTarget}
                    hideDate
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions found"
          description="Try adjusting your filters or date range."
        />
      )}

      <ExpenseFormModal
        isOpen={isExpenseModalOpen}
        onClose={() => { setIsExpenseModalOpen(false); setEditingTx(null); }}
        onSubmit={handleFormSubmit}
        initialData={editingTx}
      />
      <IncomeFormModal
        isOpen={isIncomeModalOpen}
        onClose={() => { setIsIncomeModalOpen(false); setEditingTx(null); }}
        onSubmit={handleFormSubmit}
        initialData={editingTx}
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