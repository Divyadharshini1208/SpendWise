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
  Sparkles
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
    { label: 'Profile', path: '/profile', icon: User }
  ];

  return (
    <aside className="hidden lg:flex fixed top-0 bottom-0 left-0 z-40 w-60 bg-white dark:bg-zinc-950 border-r border-slate-200 dark:border-zinc-800 flex-col justify-between">
      <div>
        <div className="h-16 flex items-center px-5 border-b border-slate-100 dark:border-zinc-800">
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-700 flex items-center justify-center text-white font-bold text-lg">
              ₹
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-zinc-100 tracking-tight">SpendWise</span>
          </NavLink>
        </div>

        <div className="p-3">
          <button
            onClick={onOpenAiModal}
            className="w-full p-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 flex items-center gap-2.5 hover:border-teal-600/40 transition-colors text-left"
          >
            <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-300" />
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
                      ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 border border-teal-200/70 dark:border-teal-900/50'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-slate-900 dark:hover:text-zinc-100 border border-transparent'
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

      <div className="p-3 border-t border-slate-100 dark:border-zinc-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
