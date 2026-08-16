import React, { useState, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { UserAvatar, hasCustomPhoto } from '../components/UserAvatar';
import { AccountMenuCard } from '../components/AccountMenuCard';
import {
  User,
  Wallet,
  Upload,
  Settings,
  Save,
  CheckCircle2,
  Camera,
  AlertCircle,
  ArrowLeft,
  FileDown,
  PieChart,
  Sparkles,
  LogOut
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { getDateKey, getMonthKey } from '../utils/dateUtils';

const MAX_FILE_SIZE_MB = 10;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const ACCOUNT_ITEMS = [
  {
    to: '/profile/personal',
    icon: User,
    title: 'Personal Information',
    description: 'Manage your name, email, and profile photo',
    actionLabel: 'Manage'
  },
  {
    to: '/profile/budget',
    icon: Wallet,
    title: 'Budget',
    description: 'Set and manage your monthly spending limit',
    actionLabel: 'Manage'
  },
  {
    to: '/profile/export',
    icon: FileDown,
    title: 'Export Data',
    description: 'Download your SpendWise transactions and reports',
    actionLabel: 'Export'
  },
  {
    to: '/settings',
    icon: Settings,
    title: 'Settings',
    description: 'Customize theme, notifications, and preferences',
    actionLabel: 'Customize'
  }
];

const EXTRA_ITEMS = [
  {
    to: '/analytics',
    icon: PieChart,
    title: 'Reports',
    description: 'View spending analytics and insights',
    actionLabel: 'View'
  }
];

export const ProfileMyAccount = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleHelp = () => {
    window.dispatchEvent(new CustomEvent('spendwise:open-help'));
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="space-y-4">
      <div className="sw-card p-4 flex items-center gap-3.5">
        <UserAvatar
          name={currentUser?.name}
          photoURL={currentUser?.photoURL}
          size="lg"
          className="ring-2 ring-[var(--sw-border-strong)] dark:ring-violet-700 shrink-0"
        />
        <div className="min-w-0">
          <p className="text-base font-bold text-[var(--sw-heading)] truncate">
            {currentUser?.name || 'User'}
          </p>
          <p className="text-xs text-[var(--sw-muted)] truncate">
            {currentUser?.email}
          </p>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-2.5 px-0.5">
          My Account
        </h3>
        <ul className="space-y-2">
          {ACCOUNT_ITEMS.map((item) => (
            <li key={item.to}>
              <AccountMenuCard {...item} />
            </li>
          ))}
          {EXTRA_ITEMS.map((item) => (
            <li key={item.to}>
              <AccountMenuCard {...item} />
            </li>
          ))}
          <li>
            <AccountMenuCard
              icon={Sparkles}
              title="Help"
              description="Get AI-powered assistance with SpendWise"
              actionLabel="Open"
              onClick={handleHelp}
            />
          </li>
          <li>
            <AccountMenuCard
              icon={LogOut}
              title="Logout"
              description="Sign out of your SpendWise account"
              actionLabel="Sign out"
              variant="danger"
              onClick={handleLogout}
            />
          </li>
        </ul>
      </div>
    </div>
  );
};

export const ProfilePersonalInfo = () => {
  const { currentUser, updateProfile } = useAuth();
  const { showToast } = useData();

  const [name, setName] = useState(currentUser?.name || '');
  const [email] = useState(currentUser?.email || '');
  const [avatarPreview, setAvatarPreview] = useState(
    hasCustomPhoto(currentUser?.photoURL) ? currentUser.photoURL : ''
  );
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarError, setAvatarError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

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
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => reject(new Error('Failed to process image.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    setAvatarError('');
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setAvatarError('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarError('Image is too large. Max 10MB.');
      return;
    }
    try {
      const dataUrl = await compressImage(file);
      setAvatarPreview(dataUrl);
      setAvatarFile(dataUrl);
    } catch (err) {
      setAvatarError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsSaved(false);
    try {
      await updateProfile({ name, photoURL: avatarFile || avatarPreview || '' });
      setAvatarFile(null);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
      showToast('Profile updated successfully!', 'success');
    } catch {
      showToast('Failed to save profile.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="sw-card p-4 sm:p-5 space-y-5">
      <h3 className="sw-section-title">Personal Information</h3>

      {isSaved && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Profile saved successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative shrink-0">
            <UserAvatar
              name={name || currentUser?.name}
              photoURL={avatarPreview}
              size="xl"
              className="ring-2 ring-[var(--sw-border-strong)] dark:ring-violet-700"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-white flex items-center justify-center shadow-md"
              aria-label="Upload profile picture"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} className="hidden" />
          </div>
          <div className="text-center sm:text-left space-y-1">
            <p className="text-base font-bold text-[var(--sw-heading)]">{currentUser?.name}</p>
            <p className="text-xs text-[var(--sw-muted)]">{currentUser?.email}</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} className="text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline">
              Change photo
            </button>
            <p className="text-[10px] text-[var(--sw-faint)]">JPG, PNG or WEBP · Max {MAX_FILE_SIZE_MB}MB</p>
          </div>
        </div>

        {avatarError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {avatarError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">Full Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="sw-input" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">Email Address</label>
            <input type="email" value={email} disabled className="sw-input opacity-60 cursor-not-allowed" />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isSubmitting} className="sw-btn-primary px-5 py-2.5 text-sm disabled:opacity-60">
            <Save className="w-4 h-4" />
            {isSubmitting ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

const escapeCsv = (value) => {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildCsv = (transactions) => {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Payment Method'];
  const rows = transactions.map((tx) => [
    tx.date,
    tx.type,
    tx.category || tx.source || '',
    tx.description || '',
    tx.amount,
    tx.paymentMethod || ''
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
};

const buildPrintableHtml = (transactions, startDate, endDate) => {
  const rows = transactions.map((tx) => `
    <tr>
      <td>${tx.date}</td>
      <td>${tx.type}</td>
      <td>${tx.category || tx.source || ''}</td>
      <td>${tx.description || ''}</td>
      <td>${formatCurrency(tx.amount)}</td>
      <td>${tx.paymentMethod || ''}</td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>SpendWise Export</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 24px; color: #1e1b4b; }
          h1 { color: #6d28d9; font-size: 20px; }
          p { color: #514a7a; font-size: 12px; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th { background: #ede9fe; color: #5b21b6; text-align: left; padding: 8px; }
          td { border-bottom: 1px solid #e9e5f5; padding: 8px; }
        </style>
      </head>
      <body>
        <h1>SpendWise Transaction Report</h1>
        <p>Period: ${startDate || 'All time'} to ${endDate || 'All time'} · ${transactions.length} records</p>
        <table>
          <thead>
            <tr>
              <th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Amount</th><th>Payment</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </body>
    </html>
  `;
};

export const ProfileExport = () => {
  const { transactions, showToast } = useData();
  const [dateRange, setDateRange] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const currentMonthKey = getMonthKey();

  const filtered = transactions.filter((tx) => {
    const key = getDateKey(tx.date);
    if (dateRange === 'month') {
      return key.startsWith(currentMonthKey);
    }
    if (dateRange === 'custom') {
      if (startDate && key < startDate) return false;
      if (endDate && key > endDate) return false;
    }
    return true;
  });

  const downloadFile = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = async () => {
    if (filtered.length === 0) {
      showToast('No transactions found for the selected date range.', 'info');
      return;
    }

    setIsExporting(true);
    const stamp = new Date().toISOString().slice(0, 10);

    try {
      if (format === 'csv') {
        downloadFile(buildCsv(filtered), `spendwise_transactions_${stamp}.csv`, 'text/csv;charset=utf-8');
        showToast('CSV export downloaded!', 'success');
      } else if (format === 'pdf') {
        const html = buildPrintableHtml(
          filtered,
          dateRange === 'custom' ? startDate : dateRange === 'month' ? currentMonthKey : null,
          dateRange === 'custom' ? endDate : dateRange === 'month' ? currentMonthKey : null
        );
        const printWindow = window.open('', '_blank', 'noopener,noreferrer');
        if (!printWindow) {
          showToast('Unable to open print window. Please allow popups.', 'error');
          return;
        }
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        showToast('PDF report ready — use Save as PDF in the print dialog.', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Export failed. Please try again.', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="sw-card p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="sw-icon-box w-10 h-10">
          <FileDown className="w-[18px] h-[18px]" />
        </div>
        <div>
          <h3 className="sw-section-title">Export Data</h3>
          <p className="text-xs text-[var(--sw-muted)] mt-0.5">
            Download your transactions and reports
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-2">Date Range</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'all', label: 'All Time' },
            { id: 'month', label: 'This Month' },
            { id: 'custom', label: 'Custom' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateRange(opt.id)}
              className={`px-2 py-2 rounded-xl border text-xs font-semibold transition-all ${
                dateRange === opt.id
                  ? 'border-[var(--sw-accent)] bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] ring-1 ring-[var(--sw-accent-glow)]'
                  : 'border-[var(--sw-border)] text-[var(--sw-muted)] hover:border-[var(--sw-border-strong)] hover:bg-[var(--sw-accent-soft)]/50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {dateRange === 'custom' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">From date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="sw-input text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">To date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="sw-input text-sm" />
          </div>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-2">Format</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'csv', label: 'CSV', hint: 'Spreadsheet friendly' },
            { id: 'pdf', label: 'PDF', hint: 'Print / Save as PDF' }
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFormat(opt.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                format === opt.id
                  ? 'border-[var(--sw-accent)] bg-[var(--sw-accent-soft)] ring-1 ring-[var(--sw-accent-glow)]'
                  : 'border-[var(--sw-border)] hover:border-[var(--sw-border-strong)] hover:bg-[var(--sw-accent-soft)]/50'
              }`}
            >
              <span className="text-sm font-bold text-[var(--sw-heading)]">{opt.label}</span>
              <span className="block text-[11px] text-[var(--sw-muted)] mt-0.5">{opt.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-[var(--sw-muted)]">
        {filtered.length} transaction{filtered.length === 1 ? '' : 's'} ready to export
      </p>

      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="sw-btn-primary w-full sm:w-auto px-6 py-2.5 text-sm disabled:opacity-60"
      >
        <Upload className="w-4 h-4" />
        {isExporting ? 'Preparing…' : 'Export Data'}
      </button>
    </div>
  );
};

export const Profile = () => {
  const location = useLocation();
  const isHub = location.pathname === '/profile' || location.pathname === '/profile/';

  return (
    <div className="space-y-3 animate-fade-in max-w-2xl mx-auto">
      <div className="sw-page-header flex items-center gap-3">
        <div className="sw-icon-box w-11 h-11">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h2 className="sw-page-title">Profile</h2>
          <p className="text-xs text-[var(--sw-muted)] mt-0.5">
            {isHub ? 'Manage your SpendWise account' : 'Account settings and preferences'}
          </p>
        </div>
      </div>

      {!isHub && (
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Account
        </Link>
      )}

      <Outlet />
    </div>
  );
};