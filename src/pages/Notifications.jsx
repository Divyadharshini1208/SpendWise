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
        return <Target className="w-5 h-5 text-[var(--sw-accent)]" />;
      case 'recurring_reminder':
        return <Repeat className="w-5 h-5 text-[var(--sw-accent)]" />;
      default:
        return <Bell className="w-5 h-5 text-sky-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header */}
      <div className="sw-page-header flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="sw-icon-box w-10 h-10">
              <Bell className="w-5 h-5" />
            </div>
            <h2 className="sw-page-title">In-App Notifications</h2>
          </div>
          <p className="text-xs text-[var(--sw-muted)] mt-1">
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
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 sw-card-hover ${
                !n.read
                  ? 'bg-[var(--sw-accent-soft)]/50 border-[var(--sw-accent)]/30'
                  : 'bg-[var(--sw-surface)] border-[var(--sw-border)] opacity-80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="sw-icon-box w-10 h-10 shrink-0">
                  {getNotifIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-[var(--sw-heading)]">{n.title}</h4>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--sw-muted)] mt-0.5">{n.message}</p>
                  <span className="text-[10px] text-[var(--sw-faint)] mt-1 block">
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
                  className="p-1.5 rounded-lg text-[var(--sw-accent)] hover:bg-[var(--sw-accent-soft)] text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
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