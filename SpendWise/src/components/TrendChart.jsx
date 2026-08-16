import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../utils/formatters';

export const TrendChart = ({ transactions = [] }) => {
  const [timeframe, setTimeframe] = useState('monthly'); // 'weekly' | 'monthly' | 'yearly'

  // Generate chart points based on timeframe
  const generateTrendData = () => {
    const expenses = transactions.filter(t => t.type === 'expense');
    if (!expenses.length) return [];

    if (timeframe === 'weekly') {
      // Last 7 days
      const days = [];
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const iso = d.toISOString().split('T')[0];
        const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
        
        const dayExpenses = expenses
          .filter(t => t.date === iso)
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);

        days.push({ label: dayLabel, spending: dayExpenses });
      }
      return days;
    }

    if (timeframe === 'yearly') {
      // Last 12 months
      const months = [];
      const today = new Date();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const mKey = d.toISOString().slice(0, 7);
        const mLabel = d.toLocaleDateString('en-US', { month: 'short' });

        const monthExpenses = expenses
          .filter(t => t.date && t.date.startsWith(mKey))
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);

        months.push({ label: mLabel, spending: monthExpenses });
      }
      return months;
    }

    // Default: Monthly (4 weeks or last 6 months)
    const months = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const mKey = d.toISOString().slice(0, 7);
      const mLabel = d.toLocaleDateString('en-US', { month: 'short' });

      const monthExpenses = expenses
        .filter(t => t.date && t.date.startsWith(mKey))
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      months.push({ label: mLabel, spending: monthExpenses });
    }
    return months;
  };

  const chartData = generateTrendData();

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg border border-slate-800 space-y-1">
          <p className="font-bold text-slate-200">{label}</p>
          <p className="text-teal-400">Spending: {formatCurrency(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-3">
      {/* Timeframe switcher tabs */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Spending Trend Trajectory
        </span>
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {['weekly', 'monthly', 'yearly'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg capitalize transition-all ${
                timeframe === tf
                  ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        {chartData.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
              <XAxis 
                dataKey="label" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 12 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                tickFormatter={(v) => formatCurrency(v).replace(/[^0-9₹kM.]/g, '')}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="spending" 
                stroke="#6366F1" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#6366F1', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, fill: '#4F46E5' }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-400 font-medium">
            No data for timeframe selection
          </div>
        )}
      </div>
    </div>
  );
};