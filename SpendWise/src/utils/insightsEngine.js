import { calculateMonthlyMetrics, calculateCategoryBreakdown } from './calculations';
import { getMonthKey, getMonthTitle } from './dateUtils';
import { formatCurrency, formatPercentage } from './formatters';

/**
 * Generate intelligent rule-based financial insights
 * @param {Array} transactions 
 * @param {number} monthlyBudget 
 * @returns {Array} List of insight objects
 */
export const generateFinancialInsights = (transactions = [], monthlyBudget = 0) => {
  const insights = [];
  const today = new Date();
  const currentMonthKey = getMonthKey(today);

  // Get last month key
  const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthKey = getMonthKey(lastMonthDate);

  const currentMetrics = calculateMonthlyMetrics(transactions, monthlyBudget, currentMonthKey);
  const lastMetrics = calculateMonthlyMetrics(transactions, monthlyBudget, lastMonthKey);

  // 1. Budget Warning / Exceeded Insight
  if (currentMetrics.budgetStatus === 'exceeded') {
    insights.push({
      id: 'ins_budget_exceeded',
      type: 'warning',
      title: 'Budget Limit Exceeded',
      description: `You have exceeded your monthly budget of ${formatCurrency(monthlyBudget)} by ${formatCurrency(Math.abs(currentMetrics.remainingBudget))}.`,
      impact: 'high'
    });
  } else if (currentMetrics.budgetStatus === 'near_limit') {
    insights.push({
      id: 'ins_budget_near',
      type: 'alert',
      title: 'Near Budget Limit',
      description: `You have used ${formatPercentage(currentMetrics.budgetUsagePercent, 0)} of your budget. You have ${formatCurrency(currentMetrics.remainingBudget)} remaining.`,
      impact: 'high'
    });
  }

  // 2. Month-over-Month Spending Velocity Insight
  if (lastMetrics.monthlyExpenses > 0) {
    const diff = currentMetrics.monthlyExpenses - lastMetrics.monthlyExpenses;
    const changePercent = Math.abs((diff / lastMetrics.monthlyExpenses) * 100);

    if (diff > 0 && changePercent > 5) {
      insights.push({
        id: 'ins_mom_increase',
        type: 'negative',
        title: 'Increased Spending',
        description: `Your expenses increased by ${formatPercentage(changePercent, 1)} compared to last month (${getMonthTitle(lastMonthKey)}).`,
        impact: 'medium'
      });
    } else if (diff < 0 && changePercent > 5) {
      insights.push({
        id: 'ins_mom_decrease',
        type: 'positive',
        title: 'Great Savings Progress',
        description: `Your expenses decreased by ${formatPercentage(changePercent, 1)} compared to last month! Keep it up.`,
        impact: 'high'
      });
    }
  }

  // 3. Highest Spending Category Insight
  const categoryBreakdown = calculateCategoryBreakdown(transactions, currentMonthKey);
  if (categoryBreakdown.length > 0) {
    const topCategory = categoryBreakdown[0];
    insights.push({
      id: 'ins_top_category',
      type: 'info',
      title: 'Highest Expense Area',
      description: `${topCategory.name} is your highest spending category this month, accounting for ${formatPercentage(topCategory.percentage, 1)} (${formatCurrency(topCategory.amount)}) of total spending.`,
      impact: 'medium'
    });

    // Specific check for Subscriptions category percentage
    const subCategory = categoryBreakdown.find(c => c.name.toLowerCase() === 'subscriptions');
    if (subCategory && subCategory.percentage > 5) {
      insights.push({
        id: 'ins_subscription_ratio',
        type: 'suggestion',
        title: 'Subscription Review',
        description: `Subscriptions account for ${formatPercentage(subCategory.percentage, 1)} of your monthly expenses. Consider reviewing unused services.`,
        impact: 'low'
      });
    }
  }

  // 4. Daily Average Spending Insight
  if (currentMetrics.averageDailySpend > 0) {
    insights.push({
      id: 'ins_daily_avg',
      type: 'neutral',
      title: 'Daily Spending Velocity',
      description: `Your average daily spending is ${formatCurrency(currentMetrics.averageDailySpend)} per day so far this month.`,
      impact: 'low'
    });
  }

  // 5. Income vs Expense Ratio Insight
  if (currentMetrics.monthlyIncome > 0) {
    const savingsRatio = ((currentMetrics.monthlyIncome - currentMetrics.monthlyExpenses) / currentMetrics.monthlyIncome) * 100;
    if (savingsRatio >= 20) {
      insights.push({
        id: 'ins_savings_ratio',
        type: 'positive',
        title: 'Healthy Savings Rate',
        description: `You are saving ${formatPercentage(savingsRatio, 1)} of your income this month. Excellent financial health!`,
        impact: 'high'
      });
    }
  }

  return insights;
};

/**
 * Format user financial context for Future AI Assistant prompt interface ("Ask your expenses")
 * @param {Object} user 
 * @param {Array} transactions 
 * @param {number} budget 
 * @param {string} userQuestion 
 * @returns {Object} Structured context payload
 */
export const prepareAiFinancialPayload = (user, transactions = [], budget = 0, userQuestion = '') => {
  const currentMonthKey = getMonthKey();
  const metrics = calculateMonthlyMetrics(transactions, budget, currentMonthKey);
  const categoryBreakdown = calculateCategoryBreakdown(transactions, currentMonthKey);

  return {
    user: {
      name: user?.name || 'User',
      currency: 'INR'
    },
    question: userQuestion,
    financialSummary: {
      currentMonth: getMonthTitle(currentMonthKey),
      income: metrics.monthlyIncome,
      expenses: metrics.monthlyExpenses,
      netBalance: metrics.netBalance,
      budget: metrics.monthlyBudget,
      remainingBudget: metrics.remainingBudget,
      averageDailySpend: metrics.averageDailySpend,
      topCategories: categoryBreakdown.slice(0, 5)
    },
    recentTransactions: transactions.slice(0, 10).map(t => ({
      date: t.date,
      type: t.type,
      category: t.category,
      amount: t.amount,
      description: t.description
    }))
  };
};

/**
 * Intelligent Rule-Based Quick Answer Engine for AI Query modal
 * @param {string} question 
 * @param {Array} transactions 
 * @param {number} budget 
 * @returns {string} Natural language response
 */
export const answerExpenseQuery = (question = '', transactions = [], budget = 0) => {
  const q = question.toLowerCase().trim();
  const currentMonthKey = getMonthKey();
  const metrics = calculateMonthlyMetrics(transactions, budget, currentMonthKey);
  const categoryBreakdown = calculateCategoryBreakdown(transactions, currentMonthKey);

  if (q.includes('most') || q.includes('highest spending') || q.includes('where did i spend')) {
    if (categoryBreakdown.length > 0) {
      const top = categoryBreakdown[0];
      return `You spent the most on **${top.name}** this month, totaling **${formatCurrency(top.amount)}** (${top.percentage}% of your total expenses).`;
    }
    return 'You have not recorded any expenses yet this month.';
  }

  if (q.includes('food')) {
    const food = categoryBreakdown.find(c => c.name.toLowerCase() === 'food');
    if (food) {
      return `You have spent **${formatCurrency(food.amount)}** on Food this month (${food.percentage}% of total expenses).`;
    }
    return 'You have ₹0 recorded expenses for Food this month.';
  }

  if (q.includes('reduce') || q.includes('save') || q.includes('cut')) {
    if (categoryBreakdown.length > 0) {
      const top = categoryBreakdown[0];
      return `To reduce spending, look into **${top.name}** which is your largest expense category (${formatCurrency(top.amount)}). Cutting back even 15% in this category will save you ${formatCurrency(top.amount * 0.15)} monthly!`;
    }
    return 'Set category spending caps under the Budget tab to keep expenses low.';
  }

  if (q.includes('afford') || q.includes('purchase')) {
    const remaining = metrics.remainingBudget;
    if (remaining > 5000) {
      return `Yes! You currently have **${formatCurrency(remaining)}** remaining in your monthly budget. A ₹5,000 purchase fits within your budget.`;
    }
    return `Caution: You only have **${formatCurrency(remaining)}** remaining in your monthly budget. A ₹5,000 purchase may cause you to exceed your budget limit.`;
  }

  if (q.includes('compare') || q.includes('last month')) {
    const today = new Date();
    const lastMonthKey = getMonthKey(new Date(today.getFullYear(), today.getMonth() - 1, 1));
    const lastMetrics = calculateMonthlyMetrics(transactions, budget, lastMonthKey);

    const diff = metrics.monthlyExpenses - lastMetrics.monthlyExpenses;
    if (diff > 0) {
      return `Your spending this month (${formatCurrency(metrics.monthlyExpenses)}) is **${formatCurrency(diff)} higher** than last month (${formatCurrency(lastMetrics.monthlyExpenses)}).`;
    } else {
      return `Your spending this month (${formatCurrency(metrics.monthlyExpenses)}) is **${formatCurrency(Math.abs(diff))} lower** than last month! Great job managing your budget.`;
    }
  }

  // Default response summarizing current status
  return `This month, your total income is **${formatCurrency(metrics.monthlyIncome)}** and total expenses are **${formatCurrency(metrics.monthlyExpenses)}**. You have **${formatCurrency(metrics.remainingBudget)}** remaining in your budget.`;
};