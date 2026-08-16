import { isDateInMonth, getMonthKey } from './dateUtils';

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
