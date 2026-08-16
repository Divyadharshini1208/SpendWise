import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { UserAvatar, hasCustomPhoto } from '../components/UserAvatar';
import { User, Sun, Moon, Save, CheckCircle2, Download, Camera, Wallet, AlertCircle } from 'lucide-react';

const MAX_FILE_SIZE_MB = 10;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const Profile = () => {
  const { currentUser, updateProfile, theme, toggleTheme } = useAuth();
  const { budget, updateBudget, transactions, goals, showToast } = useData();

  const [name, setName] = useState(currentUser?.name || '');
  const [email] = useState(currentUser?.email || '');

  const [avatarPreview, setAvatarPreview] = useState(
    hasCustomPhoto(currentUser?.photoURL) ? currentUser.photoURL : ''
  );
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarError, setAvatarError] = useState('');
  const fileInputRef = useRef(null);

  const [monthlyBudgetInput, setMonthlyBudgetInput] = useState(budget?.monthlyLimit ?? 0);
  const [budgetSaved, setBudgetSaved] = useState(false);
  const [budgetSaving, setBudgetSaving] = useState(false);

  const [isSaved, setIsSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const compressImage = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1600;
          const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error('Failed to process image. Please try another file.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read image file. Please try again.'));
      reader.readAsDataURL(file);
    });

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    setAvatarError('');
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setAvatarError('Unsupported file type. Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setAvatarError('Image is too large. Please upload a file up to 10MB.');
      return;
    }

    try {
      const compressedDataUrl = await compressImage(file);
      setAvatarPreview(compressedDataUrl);
      setAvatarFile(compressedDataUrl);
    } catch (err) {
      setAvatarError(err.message || 'Failed to process image. Please try another file.');
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSaved(false);
    try {
      const photoURL = avatarFile || avatarPreview || '';
      await updateProfile({ name, photoURL });
      setAvatarFile(null);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      console.error(err);
      showToast('Failed to save profile.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBudgetSave = async (e) => {
    e.preventDefault();
    const val = Number(monthlyBudgetInput);
    if (isNaN(val) || val < 0) {
      showToast('Please enter a valid budget amount.', 'error');
      return;
    }
    setBudgetSaving(true);
    setBudgetSaved(false);
    try {
      await updateBudget(val);
      setBudgetSaved(true);
      setTimeout(() => setBudgetSaved(false), 3000);
    } catch (err) {
      showToast('Failed to save budget.', 'error');
    } finally {
      setBudgetSaving(false);
    }
  };

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({
      exportDate: new Date().toISOString(),
      budget,
      goals,
      transactions
    }, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `spendwise_export_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Financial data exported as JSON!', 'success');
  };

  const cardClass = 'p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-4';
  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-600/40 focus:border-teal-600';

  return (
    <div className="space-y-4 animate-fade-in max-w-3xl mx-auto">
      <div className={`flex items-center gap-3 ${cardClass}`}>
        <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">Profile & preferences</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-500 mt-0.5">
            Account, budget, and appearance
          </p>
        </div>
      </div>

      <div className={cardClass}>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
          Profile information
        </h3>

        {isSaved && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Profile saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative shrink-0">
              <UserAvatar
                name={name || currentUser?.name}
                photoURL={avatarPreview}
                size="xl"
                className="ring-2 ring-teal-700/15 dark:ring-teal-400/20"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center shadow-md transition-colors"
                title="Upload profile picture"
                aria-label="Upload profile picture"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="text-center sm:text-left space-y-1">
              <p className="text-base font-bold text-slate-900 dark:text-zinc-100">{currentUser?.name}</p>
              <p className="text-xs text-slate-500 dark:text-zinc-500">{currentUser?.email}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-teal-700 dark:text-teal-300 hover:underline"
              >
                Change photo
              </button>
              <p className="text-[10px] text-slate-400">JPG, PNG or WEBP · Max {MAX_FILE_SIZE_MB}MB</p>
            </div>
          </div>

          {avatarError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{avatarError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 text-slate-500 text-sm font-medium cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 transition-colors flex items-center gap-2 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving…' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className={cardClass}>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
            <Wallet className="w-4 h-4" />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
            Monthly budget
          </h3>
        </div>

        {budgetSaved && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Monthly budget updated!</span>
          </div>
        )}

        <form onSubmit={handleBudgetSave} className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-300 mb-1.5">
              Monthly spending limit (₹)
            </label>
            <input
              type="number"
              value={monthlyBudgetInput}
              onChange={(e) => setMonthlyBudgetInput(e.target.value)}
              min="0"
              placeholder="e.g. 15000"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={budgetSaving}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 transition-colors flex items-center gap-2 disabled:opacity-60 shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>{budgetSaving ? 'Saving…' : 'Save Budget'}</span>
          </button>
        </form>

        <p className="text-xs text-slate-500 dark:text-zinc-500">
          Current limit:{' '}
          <span className="font-semibold text-slate-700 dark:text-zinc-300">
            ₹{budget?.monthlyLimit?.toLocaleString('en-IN') ?? '—'}
          </span>
        </p>
      </div>

      <div className={cardClass}>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-500">
          Appearance
        </h3>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => theme !== 'light' && toggleTheme()}
            className={`flex-1 p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              theme === 'light'
                ? 'bg-teal-700 text-white border-teal-700'
                : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => theme !== 'dark' && toggleTheme()}
            className={`flex-1 p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
              theme === 'dark'
                ? 'bg-zinc-700 text-white border-zinc-600'
                : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <button
          type="button"
          onClick={handleExportJSON}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-900 bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-900/40 transition-colors flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Export all data as JSON</span>
        </button>
      </div>
    </div>
  );
};
