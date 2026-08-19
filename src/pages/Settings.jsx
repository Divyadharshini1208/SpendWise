import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Settings as SettingsIcon, ShieldCheck, Sun, Moon, Monitor, ArrowLeft, Bell, Lock, Check, Banknote, Save } from 'lucide-react';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', description: 'Light theme', icon: Sun },
  { id: 'dark', label: 'Dark', description: 'Dark teal theme', icon: Moon },
  { id: 'system', label: 'System', description: 'Use device appearance', icon: Monitor }
];

export const Settings = () => {
  const { themePreference, setThemePreference } = useAuth();
  const { initialCashBalance, setInitialCashBalance } = useData();
  const [cashInput, setCashInput] = useState(initialCashBalance ?? 0);
  const [isSavingCash, setIsSavingCash] = useState(false);

  const handleSaveCashBalance = async (e) => {
    e.preventDefault();
    const val = Number(cashInput);
    if (isNaN(val) || val < 0) return;
    setIsSavingCash(true);
    try {
      await setInitialCashBalance(val);
    } finally {
      setIsSavingCash(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in max-w-2xl mx-auto">
      <div className="sw-page-header flex items-center gap-3">
        <div className="sw-icon-box w-11 h-11">
          <SettingsIcon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="sw-page-title">Settings</h2>
          <p className="text-xs text-[var(--sw-muted)] mt-0.5">
            Customize appearance and preferences
          </p>
        </div>
      </div>

      <Link
        to="/profile"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to My Account
      </Link>

      <section className="sw-card p-4 sm:p-5 space-y-3">
        <div>
          <h3 className="sw-section-title">Appearance</h3>
          <p className="text-xs text-[var(--sw-muted)] mt-0.5">Theme</p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setThemePreference(opt.id)}
                className={`relative flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl border transition-all duration-200 ${
                  isSelected
                    ? 'border-[var(--sw-accent)] bg-[var(--sw-accent-soft)] shadow-sm ring-1 ring-[var(--sw-accent-glow)]'
                    : 'border-[var(--sw-border)] bg-[var(--sw-surface)] hover:border-[var(--sw-border-strong)] hover:bg-[var(--sw-accent-soft)]/60'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[var(--sw-accent)] text-[var(--sw-on-accent)] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5" strokeWidth={3} />
                  </span>
                )}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--sw-accent)] text-[var(--sw-on-accent)]'
                      : 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[var(--sw-heading)]">{opt.label}</p>
                <p className="text-[10px] text-[var(--sw-muted)] mt-0.5 leading-tight hidden sm:block">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="sw-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="sw-icon-box w-9 h-9">
            <Banknote className="w-4 h-4" />
          </div>
          <div>
            <h3 className="sw-section-title">Cash Balance</h3>
            <p className="text-xs text-[var(--sw-muted)] mt-0.5">Set your initial physical cash on hand</p>
          </div>
        </div>
        <form onSubmit={handleSaveCashBalance} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Initial Cash Balance (₹)
            </label>
            <input
              type="number"
              value={cashInput}
              onChange={(e) => setCashInput(e.target.value)}
              placeholder="e.g. 5000"
              required
              min="0"
              step="any"
              className="sw-input text-base font-semibold"
            />
            <p className="text-[10px] text-[var(--sw-faint)] mt-1">
              Cash income adds to this amount; cash expenses subtract from it.
            </p>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSavingCash}
              className="sw-btn-primary px-5 py-2.5 text-xs disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {isSavingCash ? 'Saving…' : 'Save Cash Balance'}
            </button>
          </div>
        </form>
      </section>

      <section className="sw-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="sw-icon-box w-9 h-9">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="sw-section-title">Notifications</h3>
            <p className="text-xs text-[var(--sw-muted)] mt-0.5">Notification preferences</p>
          </div>
        </div>
        <p className="text-xs text-[var(--sw-muted)] leading-relaxed">
          Budget alerts and spending reminders appear in your notification center when enabled. Manage alerts from the Budget section in your profile.
        </p>
      </section>

      <section className="sw-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="sw-icon-box w-9 h-9">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="sw-section-title">Security / Account</h3>
            <p className="text-xs text-[var(--sw-muted)] mt-0.5">Authentication and access</p>
          </div>
        </div>
        <p className="text-xs text-[var(--sw-muted)] leading-relaxed">
          Your account is secured with Firebase Authentication. Use Forgot Password on the login page to reset your credentials. Email changes require contacting support.
        </p>
      </section>

      <section className="sw-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="sw-icon-box w-9 h-9">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="sw-section-title">Privacy</h3>
            <p className="text-xs text-[var(--sw-muted)] mt-0.5">Data privacy information</p>
          </div>
        </div>
        <p className="text-xs text-[var(--sw-muted)] leading-relaxed">
          Your transactions are stored securely in Firebase and linked to your authenticated user ID. Only you can access your financial data.
        </p>
      </section>
    </div>
  );
};