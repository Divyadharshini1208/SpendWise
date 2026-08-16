import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import { INCOME_SOURCES, PAYMENT_METHODS } from '../utils/demoData';
import { validateTransaction } from '../utils/validators';
import { getTodayISO } from '../utils/dateUtils';
import { LoadingSpinner } from './Loading';

export const IncomeFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState({
    amount: '',
    source: INCOME_SOURCES[0],
    description: '',
    date: getTodayISO(),
    paymentMethod: PAYMENT_METHODS[0]
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Synchronous lock to prevent duplicate form submissions (double-click).
  const submittingRef = useRef(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        amount: initialData.amount || '',
        source: initialData.source || INCOME_SOURCES[0],
        description: initialData.description || '',
        date: initialData.date || getTodayISO(),
        paymentMethod: initialData.paymentMethod || PAYMENT_METHODS[0]
      });
    } else {
      setFormData({
        amount: '',
        source: INCOME_SOURCES[0],
        description: '',
        date: getTodayISO(),
        paymentMethod: PAYMENT_METHODS[0]
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateTransaction({
      ...formData,
      category: formData.source
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Guard against duplicate submissions (rapid double-click / Enter).
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      await onSubmit({
        ...formData,
        category: formData.source,
        type: 'income'
      });
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={initialData ? 'Edit Income Record' : 'Add New Income'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            {errors.submit}
          </div>
        )}

        {/* Amount */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Amount *
          </label>
          <input
            type="number"
            step="any"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
          />
          {errors.amount && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.amount}</p>}
        </div>

        {/* Source & Payment Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Income Source *
            </label>
            <select
              name="source"
              value={formData.source}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
            >
              {INCOME_SOURCES.map(src => (
                <option key={src} value={src}>{src}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Payment Method *
            </label>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
            >
              {PAYMENT_METHODS.map(pm => (
                <option key={pm} value={pm}>{pm}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Received Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
          />
          {errors.date && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.date}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Description / Client Note
          </label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g. Monthly Salary Deposit"
            maxLength={200}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 shadow-md shadow-emerald-600/20 transition-colors flex items-center gap-2"
          >
            {isSubmitting && <LoadingSpinner size="sm" />}
            <span>{initialData ? 'Save Changes' : 'Add Income'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
