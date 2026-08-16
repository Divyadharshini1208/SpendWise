import React from 'react';
import { useData } from '../context/DataContext';
import { formatDateFriendly } from '../utils/dateUtils';
import { EmptyState } from '../components/EmptyState';
import { Bell, Check, AlertCircle, AlertTriangle, Target, Repeat } from 'lucide-react';

export const Notifications = () => {
  const { notifications, markRead } = useData();

  const getNotifIcon = (type) => {
    switch (type) {
      case 'budget_exceeded':
        return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'budget_warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'savings_progress':
        return <Target className="w-5 h-5 text-teal-500" />;
      case 'recurring_reminder':
        return <Repeat className="w-5 h-5 text-teal-500" />;
      default:
        return <Bell className="w-5 h-5 text-sky-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Bell className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">In-App Notifications</h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Budget threshold alerts, payment reminders, and savings milestones.
          </p>
        </div>
      </div>

      {/* Notifications List */}
      {notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markRead(n.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                !n.read
                  ? 'bg-teal-50/50 dark:bg-teal-950/20 border-teal-500/30 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 opacity-80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 shadow-xs shrink-0">
                  {getNotifIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{n.title}</h4>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    {formatDateFriendly(n.createdAt)}
                  </span>
                </div>
              </div>

              {!n.read && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markRead(n.id);
                  }}
                  className="p-1.5 rounded-lg text-teal-600 dark:text-teal-400 hover:bg-teal-100 dark:hover:bg-teal-900/40 text-xs font-semibold flex items-center gap-1 shrink-0"
                >
                  <Check className="w-4 h-4" />
                  <span>Mark read</span>
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No Notifications"
          description="You're all caught up! Important alerts will appear here."
        />
      )}
    </div>
  );
};
