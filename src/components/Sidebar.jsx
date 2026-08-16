import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PieChart,
  Target,
  User,
  LogOut,
  Sparkles,
  Settings
} from 'lucide-react';

/**
 * Desktop/tablet sidebar navigation. Hidden on mobile (bottom nav used instead).
 */
export const Sidebar = ({ onOpenAiModal }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const navItems = [
    { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Activity', path: '/transactions', icon: ArrowLeftRight },
    { label: 'Reports', path: '/analytics', icon: PieChart },
    { label: 'Goals', path: '/goals', icon: Target },
    { label: 'Profile', path: '/profile', icon: User },
    { label: 'Settings', path: '/settings', icon: Settings }
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-60 bg-[var(--sw-surface)] border-r border-[var(--sw-border)] flex-col justify-between">
      <div>
        <div className="h-16 flex items-center px-5 border-b border-[var(--sw-border)]">
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--sw-accent)] flex items-center justify-center text-[var(--sw-on-accent)] font-bold text-lg shadow-[var(--sw-shadow-btn)]">
              ₹
            </div>
            <span className="font-bold text-lg text-[var(--sw-heading)] tracking-tight">SpendWise</span>
          </NavLink>
        </div>

        <div className="p-3">
          <button
            onClick={onOpenAiModal}
            className="w-full p-3 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-accent-soft)] text-[var(--sw-text)] flex items-center gap-2.5 hover:border-[var(--sw-accent)]/40 transition-colors text-left"
          >
            <Sparkles className="w-4 h-4 text-[var(--sw-accent)]" />
            <span className="text-xs font-semibold">Ask Expenses</span>
          </button>
        </div>

        <nav className="px-3 space-y-1" aria-label="Main">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)] border border-[var(--sw-border-strong)]'
                      : 'text-[var(--sw-muted)] hover:bg-[var(--sw-accent-soft)]/50 hover:text-[var(--sw-heading)] border border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="w-4 h-4" strokeWidth={isActive ? 2.4 : 2} />
                    <span className={isActive ? 'font-semibold' : ''}>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[var(--sw-border)]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[var(--sw-danger)] bg-[var(--sw-danger-soft)] border border-[var(--sw-danger)]/20 hover:bg-[var(--sw-danger)]/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};