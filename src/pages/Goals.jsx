import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { GoalCard } from '../components/GoalCard';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { Target, Plus } from 'lucide-react';

export const Goals = () => {
  const { goals, addGoal, updateGoal, deleteGoal } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    targetDate: '',
    category: 'General'
  });

  const handleOpenAdd = () => {
    setEditingGoal(null);
    setFormData({
      name: '',
      targetAmount: '',
      currentAmount: '',
      targetDate: '',
      category: 'General'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name || '',
      targetAmount: goal.targetAmount || '',
      currentAmount: goal.currentAmount || '',
      targetDate: goal.targetDate || '',
      category: goal.category || 'General'
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.targetAmount) return;

    if (editingGoal) {
      await updateGoal(editingGoal.id, formData);
    } else {
      await addGoal(formData);
    }
    setIsModalOpen(false);
  };

  const handleContribute = async (id, newCurrentAmount) => {
    await updateGoal(id, { currentAmount: newCurrentAmount });
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-semibold focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] transition-colors';

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="sw-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="sw-icon-box w-10 h-10">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="sw-page-title">Savings Goals Tracker</h2>
          </div>
          <p className="text-xs text-[var(--sw-muted)] mt-1">
            Set target financial milestones (laptop, vacation, emergency fund) and track progress.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="sw-btn-primary px-4 py-2.5 text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Goal</span>
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map(goal => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onContribute={handleContribute}
              onEdit={handleOpenEdit}
              onDelete={deleteGoal}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Target}
          title="No Savings Goals Found"
          description="Create savings targets for upcoming purchases or emergency funds."
          actionLabel="Create Savings Goal"
          onAction={handleOpenAdd}
        />
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
              Goal Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. New Laptop, Goa Vacation"
              required
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
                Target Amount *
              </label>
              <input
                type="number"
                value={formData.targetAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, targetAmount: e.target.value }))}
                placeholder="60000"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
                Already Saved Amount
              </label>
              <input
                type="number"
                value={formData.currentAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, currentAmount: e.target.value }))}
                placeholder="35000"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={formData.targetDate}
                onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
                Category Tag
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                placeholder="Gadgets, Travel, Emergency"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--sw-border)]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 text-xs font-semibold text-[var(--sw-muted)] hover:bg-[var(--sw-accent-soft)] transition-colors rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="sw-btn-primary px-5 py-2.5 text-xs"
            >
              {editingGoal ? 'Save Changes' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};