import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { TransactionCard } from '../components/TransactionCard';
import { IncomeFormModal } from '../components/IncomeFormModal';
import { EmptyState } from '../components/EmptyState';
import { INCOME_SOURCES, PAYMENT_METHODS } from '../utils/demoData';
import { formatCurrency } from '../utils/formatters';
import { TrendingUp, Plus, Filter, Search } from 'lucide-react';

export const Income = () => {
  const { transactions, addTx, updateTx, deleteTx } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState('All');
  const [selectedMethod, setSelectedMethod] = useState('All');

  const incomeOnly = transactions.filter(t => t.type === 'income');

  const filteredIncome = incomeOnly.filter(tx => {
    const matchesSearch = (tx.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (tx.source || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSource = selectedSource === 'All' || tx.source === selectedSource;
    const matchesMethod = selectedMethod === 'All' || tx.paymentMethod === selectedMethod;
    return matchesSearch && matchesSource && matchesMethod;
  });

  const totalIncomeAmount = incomeOnly.reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const handleEdit = (tx) => {
    setEditingIncome(tx);
    setIsModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    if (editingIncome) {
      await updateTx(editingIncome.id, formData);
      setEditingIncome(null);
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
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Income Management</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Log, categorize, and track all your earning streams.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Income Recorded</span>
            <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalIncomeAmount)}
            </p>
          </div>

          <button
            onClick={() => {
              setEditingIncome(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Income</span>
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
            placeholder="Search income by description or source..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Source filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="All">All Sources</option>
            {INCOME_SOURCES.map(s => (
              <option key={s} value={s}>{s}</option>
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

      {/* Income History List */}
      <div className="space-y-3">
        {filteredIncome.length > 0 ? (
          filteredIncome.map((tx) => (
            <TransactionCard
              key={tx.id}
              transaction={tx}
              onEdit={handleEdit}
              onDelete={deleteTx}
            />
          ))
        ) : (
          <EmptyState
            icon={TrendingUp}
            title="No income records found"
            description="No income matches your filter. Click below to add a new income stream."
            actionLabel="Add Income"
            onAction={() => {
              setEditingIncome(null);
              setIsModalOpen(true);
            }}
          />
        )}
      </div>

      {/* Income Modal */}
      <IncomeFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingIncome(null);
        }}
        onSubmit={handleSubmit}
        initialData={editingIncome}
      />
    </div>
  );
};
