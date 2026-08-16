/**
 * Format date string (YYYY-MM-DD) to friendly format (e.g. 15 Aug 2026)
 * @param {string|Date} dateInput
 * @returns {string}
 */
export const formatDateFriendly = (dateInput) => {
  if (!dateInput) return '';
  const date = parseTransactionDate(dateInput);
  if (!date) return '';

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
};

/**
 * Parse transaction date values into a valid Date (local calendar day).
 * Supports YYYY-MM-DD strings and ISO timestamps.
 */
export const parseTransactionDate = (dateInput) => {
  if (!dateInput) return null;

  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput;
  }

  const raw = String(dateInput).trim();
  if (!raw) return null;

  // Prefer calendar-date parsing to avoid UTC day-shift for YYYY-MM-DD.
  const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]) - 1;
    const day = Number(dateOnly[3]);
    const local = new Date(year, month, day);
    return isNaN(local.getTime()) ? null : local;
  }

  const parsed = new Date(raw);
  return isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Format date for transaction group headings (DD/MM/YYYY).
 */
export const formatDateGroupLabel = (dateInput) => {
  const date = parseTransactionDate(dateInput);
  if (!date) return 'Unknown date';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export const getDateKey = (dateInput) => {
  const date = parseTransactionDate(dateInput);
  if (!date) return 'unknown';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Group transactions by calendar date (newest day first).
 * Each group: { dateKey, label, transactions[] }
 */
export const groupTransactionsByDate = (transactions = []) => {
  const sorted = [...transactions].sort((a, b) => {
    const dateDiff = (parseTransactionDate(b.date)?.getTime() || 0) - (parseTransactionDate(a.date)?.getTime() || 0);
    if (dateDiff !== 0) return dateDiff;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });

  const groups = [];
  const indexByKey = new Map();

  sorted.forEach((tx) => {
    const dateKey = getDateKey(tx.date);
    if (!indexByKey.has(dateKey)) {
      indexByKey.set(dateKey, groups.length);
      groups.push({
        dateKey,
        label: dateKey === 'unknown' ? 'Unknown date' : formatDateGroupLabel(tx.date),
        transactions: []
      });
    }
    groups[indexByKey.get(dateKey)].transactions.push(tx);
  });

  return groups;
};

/**
 * Get YYYY-MM string for current month or date
 * @param {Date} date
 * @returns {string}
 */
export const getMonthKey = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

/**
 * Get human readable month title (e.g. August 2026)
 * @param {string} monthKey - YYYY-MM
 * @returns {string}
 */
export const getMonthTitle = (monthKey) => {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);
};

/**
 * Check if a date string falls in a specific YYYY-MM month
 * @param {string} dateStr
 * @param {string} monthKey
 * @returns {boolean}
 */
export const isDateInMonth = (dateStr, monthKey) => {
  if (!dateStr || !monthKey) return false;
  return dateStr.startsWith(monthKey);
};

/**
 * Get Today's YYYY-MM-DD string
 * @returns {string}
 */
export const getTodayISO = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get days remaining in current month
 * @returns {number}
 */
export const getDaysRemainingInMonth = () => {
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  return lastDay.getDate() - today.getDate();
};

/**
 * Format relative time (e.g. "Today", "Yesterday", "3 days ago")
 * @param {string} dateStr
 * @returns {string}
 */
export const getRelativeDate = (dateStr) => {
  if (!dateStr) return '';
  const date = parseTransactionDate(dateStr);
  if (!date) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = today - targetDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;
  return formatDateFriendly(dateStr);
};
