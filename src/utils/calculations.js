import { isDateInMonth, getMonthKey } from './dateUtils';

/**
 * Determine whether a transaction is classified as a "Bank" payment.
 * The app uses multiple non-cash methods (UPI, Credit Card, Debit Card,
 * Bank Transfer, Other) — everything that is not Cash is treated as Bank.
 * @param {string|null} paymentMethod
 * @returns {boolean}
 */
export const isBankPayment = (paymentMethod) => {
  return String(paymentMethod || '').toLowerCase() !== 'cash';
};

/**
 * Determine whether a transaction is classified as a "Cash" payment.
 * @param {string|null} paymentMethod
 * @returns {boolean}
 */
export const isCashPayment = (paymentMethod) => {
  return String(paymentMethod || '').toLowerCase() === 'cash';
};

/**
 * Single source of truth for every dashboard metric.
 *
 * - Total Balance = Cash Balance + Bank Balance (NOT income − expense).
 * - Cash Balance  = Cash Income − Cash Expenses.
 * - Bank Balance  = Bank Income − Bank Expenses.
 * - Income        = ALL income transactions regardless of payment method.
 * - Expenses      = ALL expense transactions regardless of payment method.
 * - Budget Left   = Monthly Budget − ALL expenses (both Cash and Bank).
 *
 * @param {Array} transactions
 * @param {number} monthlyBudget
 * @returns {{
 *   totalIncome: number,
 *   totalExpenses: number,
 *   cashIncome: number,
 *   cashExpenses: number,
 *   cashBalance: number,
 *   bankIncome: number,
 *   bankExpenses: number,
 *   bankBalance: number,
 *   totalBalance: number,
 *   budgetLeft: number
 * }}
 */
export const calculateDashboardMetrics = (transactions = [], monthlyBudget = 0) => {
  let totalIncome = 0;
  let totalExpenses = 0;
  let cashIncome = 0;
  let cashExpenses = 0;
  let bankIncome = 0;
  let bankExpenses = 0;

  transactions.forEach(tx => {
    const amt = Number(tx.amount) || 0;
    const isIncome = tx.type === 'income';
    const isExpense = tx.type === 'expense';
    if (!isIncome && !isExpense) return;

    if (isIncome) {
      totalIncome += amt;
    } else {
      totalExpenses += amt;
    }

    if (isCashPayment(tx.paymentMethod)) {
      if (isIncome) cashIncome += amt;
      else cashExpenses += amt;
    } else {
      if (isIncome) bankIncome += amt;
      else bankExpenses += amt;
    }
  });

  const cashBalance = cashIncome - cashExpenses;
  const bankBalance = bankIncome - bankExpenses;
  const budget = Number(monthlyBudget) || 0;

  return {
    totalIncome,
    totalExpenses,
    cashIncome,
    cashExpenses,
    cashBalance,
    bankIncome,
    bankExpenses,
    bankBalance,
    totalBalance: cashBalance + bankBalance,
    budgetLeft: budget - totalExpenses
  };
};

/**
 * Calculate total income, expense, and net balance
 * @param {Array} transactions 
 * @returns {Object} { totalIncome, totalExpenses, totalBalance }
 */
export const calculateTotals = (transactions = []) => {
  let totalIncome = 0;
  let totalExpenses = 0;

  transactions.forEach(tx => {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      totalIncome += amt;
    } else if (tx.type === 'expense') {
      totalExpenses += amt;
    }
  });

  return {
    totalIncome,
    totalExpenses,
    totalBalance: totalIncome - totalExpenses
  };
};

/**
 * Calculate current cash balance from initial cash balance + cash transactions
 * Cash income adds to cash; cash expense subtracts from cash.
 * @param {Array} transactions 
 * @param {number} initialCashBalance 
 * @returns {number} Current cash balance
 */
export const calculateCashBalance = (transactions = [], initialCashBalance = 0) => {
  const initial = Number(initialCashBalance) || 0;
  let cashTotal = initial;

  transactions.forEach(tx => {
    const isCash = isCashPayment(tx.paymentMethod);
    if (!isCash) return;

    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      cashTotal += amt;
    } else if (tx.type === 'expense') {
      cashTotal -= amt;
    }
  });

  return cashTotal;
};

/**
 * Calculate bank-related balance (non-cash transactions net)
 * Transactions using methods other than Cash affect this balance.
 * @param {Array} transactions 
 * @returns {number} Bank balance
 */
export const calculateBankBalance = (transactions = []) => {
  let bankTotal = 0;

  transactions.forEach(tx => {
    const isCash = isCashPayment(tx.paymentMethod);
    if (isCash) return;

    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      bankTotal += amt;
    } else if (tx.type === 'expense') {
      bankTotal -= amt;
    }
  });

  return bankTotal;
};

/**
 * Calculate metrics for a specific month
 * @param {Array} transactions 
 * @param {number} monthlyBudget 
 * @param {string} monthKey - YYYY-MM
 * @returns {Object}
 */
export const calculateMonthlyMetrics = (transactions = [], monthlyBudget = 0, monthKey = getMonthKey()) => {
  const monthTxs = transactions.filter(tx => isDateInMonth(tx.date, monthKey));
  const { totalIncome: monthlyIncome, totalExpenses: monthlyExpenses } = calculateTotals(monthTxs);

  const budget = Number(monthlyBudget) || 0;
  const remainingBudget = budget - monthlyExpenses;
  const budgetUsagePercent = budget > 0 ? (monthlyExpenses / budget) * 100 : 0;

  let budgetStatus = 'safe'; // default
  if (budgetUsagePercent >= 100) {
    budgetStatus = 'exceeded';
  } else if (budgetUsagePercent >= 80) {
    budgetStatus = 'near_limit';
  } else if (budgetUsagePercent >= 60) {
    budgetStatus = 'moderate';
  }

  // Find highest spending category in this month
  const categoryMap = {};
  let highestExpense = null;

  monthTxs.forEach(tx => {
    if (tx.type === 'expense') {
      const amt = Number(tx.amount) || 0;
      categoryMap[tx.category] = (categoryMap[tx.category] || 0) + amt;

      if (!highestExpense || amt > Number(highestExpense.amount)) {
        highestExpense = tx;
      }
    }
  });

  let highestCategory = 'N/A';
  let maxCatAmount = 0;
  Object.entries(categoryMap).forEach(([cat, amt]) => {
    if (amt > maxCatAmount) {
      maxCatAmount = amt;
      highestCategory = cat;
    }
  });

  // Calculate average daily spending
  const today = new Date();
  const currentMonthKey = getMonthKey(today);
  let daysPassed = today.getDate();

  // If calculating for past month, use full month days count
  if (monthKey !== currentMonthKey) {
    const [y, m] = monthKey.split('-');
    daysPassed = new Date(parseInt(y), parseInt(m), 0).getDate();
  }

  const averageDailySpend = daysPassed > 0 ? monthlyExpenses / daysPassed : 0;

  return {
    monthlyIncome,
    monthlyExpenses,
    netBalance: monthlyIncome - monthlyExpenses,
    monthlyBudget: budget,
    remainingBudget,
    budgetUsagePercent: Math.min(budgetUsagePercent, 100),
    actualBudgetUsagePercent: budgetUsagePercent,
    budgetStatus,
    highestCategory,
    highestExpense,
    transactionCount: monthTxs.length,
    averageDailySpend
  };
};

/**
 * Calculate Category percentage breakdown
 * @param {Array} transactions 
 * @param {string} monthKey 
 * @returns {Array} [{ name, amount, percentage }]
 */
export const calculateCategoryBreakdown = (transactions = [], monthKey = null) => {
  const filtered = monthKey 
    ? transactions.filter(tx => tx.type === 'expense' && isDateInMonth(tx.date, monthKey))
    : transactions.filter(tx => tx.type === 'expense');

  const totalExpense = filtered.reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
  if (totalExpense === 0) return [];

  const categoryMap = {};
  filtered.forEach(tx => {
    const amt = Number(tx.amount) || 0;
    categoryMap[tx.category] = (categoryMap[tx.category] || 0) + amt;
  });

  return Object.entries(categoryMap)
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: Number(((amount / totalExpense) * 100).toFixed(1))
    }))
    .sort((a, b) => b.amount - a.amount);
};

/**
 * Calculate Monthly Income vs Expense comparison chart data
 * @param {Array} transactions 
 * @param {number} monthCount 
 * @returns {Array} [{ month, monthKey, Income, Expense }]
 */
export const calculateMonthlyTrends = (transactions = [], monthCount = 6) => {
  const monthData = [];
  const today = new Date();

  for (let i = monthCount - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const mKey = getMonthKey(d);
    const monthName = d.toLocaleString('en-US', { month: 'short' });

    const monthTxs = transactions.filter(tx => isDateInMonth(tx.date, mKey));
    let income = 0;
    let expense = 0;

    monthTxs.forEach(tx => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      if (tx.type === 'expense') expense += amt;
    });

    monthData.push({
      monthKey: mKey,
      month: monthName,
      Income: income,
      Expense: expense
    });
  }

  return monthData;
};
