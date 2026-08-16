import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import { PREDEFINED_CATEGORIES, PAYMENT_METHODS } from '../utils/demoData';
import { validateTransaction } from '../utils/validators';
import { getTodayISO } from '../utils/dateUtils';
import { LoadingSpinner } from './Loading';

export const ExpenseFormModal = ({ isOpen, onClose, onSubmit, initialData = null }) => {
  const [formData, setFormData] = useState({
    amount: '',
    category: PREDEFINED_CATEGORIES[0],
    description: '',
    date: getTodayISO(),
    paymentMethod: PAYMENT_METHODS[0],
    isRecurring: false,
    recurringInterval: 'monthly'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Synchronous lock to prevent duplicate form submissions (double-click).
  const submittingRef = useRef(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        amount: initialData.amount || '',
        category: initialData.category || PREDEFINED_CATEGORIES[0],
        description: initialData.description || '',
        date: initialData.date || getTodayISO(),
        paymentMethod: initialData.paymentMethod || PAYMENT_METHODS[0],
        isRecurring: Boolean(initialData.isRecurring),
        recurringInterval: initialData.recurringInterval || 'monthly'
      });
    } else {
      setFormData({
        amount: '',
        category: PREDEFINED_CATEGORIES[0],
        description: '',
        date: getTodayISO(),
        paymentMethod: PAYMENT_METHODS[0],
        isRecurring: false,
        recurringInterval: 'monthly'
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateTransaction(formData);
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
        type: 'expense'
      });
      onClose();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors';

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={initialData ? 'Edit Expense Record' : 'Add New Expense'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.submit && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            {errors.submit}
          </div>
        )}

        {/* Amount */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--sw-muted)] uppercase mb-1">
            Amount *
          </label>
          <input
            type="number"
            step="any"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            className={`${inputClass} text-lg font-bold text-[var(--sw-heading)]`}
          />
          {errors.amount && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.amount}</p>}
        </div>

        {/* Category & Payment Method in grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors"
            >
              {PREDEFINED_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--sw-muted)] uppercase mb-1">
              Payment Method *
            </label>
            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors"
            >
              {PAYMENT_METHODS.map(pm => (
                <option key={pm} value={pm}>{pm}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--sw-muted)] uppercase mb-1">
            Transaction Date *
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors"
          />
          {errors.date && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.date}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-[11px] font-bold text-[var(--sw-muted)] uppercase mb-1">
            Description / Note
          </label>
          <input
            type="text"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g. Groceries at supermarket"
            maxLength={200}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors"
          />
          {errors.description && <p className="text-xs text-rose-500 mt-1 font-medium">{errors.description}</p>}
        </div>

        {/* Recurring Toggle */}
        <div className="pt-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isRecurring"
              checked={formData.isRecurring}
              onChange={handleChange}
              className="w-4 h-4 rounded text-[var(--sw-accent)] focus:ring-[var(--sw-accent)] border-[var(--sw-border)] dark:border-violet-700"
            />
            <span className="text-sm font-bold text-[var(--sw-heading)]">
              Mark as Recurring Expense
            </span>
          </label>

          {formData.isRecurring && (
            <div className="mt-2 pl-7">
              <select
                name="recurringInterval"
                value={formData.recurringInterval}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-xs font-semibold text-[var(--sw-text)]"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--sw-border)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-[var(--sw-muted)] hover:bg-[var(--sw-accent-soft)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="sw-btn-primary px-5 py-2.5 text-sm"
          >
            {isSubmitting && <LoadingSpinner size="sm" />}
            <span>{initialData ? 'Save Changes' : 'Add Expense'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};