import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from './UserAvatar';
import { Sun, Moon, Sparkles, LogOut } from 'lucide-react';
import { formatDateFriendly } from '../utils/dateUtils';

export const Navbar = ({ onOpenAiModal }) => {
  const { currentUser, theme, toggleTheme, logout } = useAuth();
  const navigate = useNavigate();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const todayStr = formatDateFriendly(new Date());

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 px-4 sm:px-6 flex items-center justify-between">
      <div className="min-w-0">
        <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-zinc-100 leading-tight truncate">
          {getGreeting()}, <span className="text-teal-800 dark:text-teal-300">{currentUser?.name?.split(' ')[0] || 'User'}</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-zinc-500 hidden sm:block">
          {todayStr}
        </p>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={onOpenAiModal}
          className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 text-white transition-colors"
          aria-label="Ask Expenses AI"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask AI</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        <button
          type="button"
          onClick={handleSignOut}
          className="hidden sm:inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-2 text-slate-600 hover:text-rose-600 dark:text-zinc-300 dark:hover:text-rose-400 transition-colors"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
          <span className="ml-1.5 text-xs font-semibold">Sign Out</span>
        </button>

        <NavLink to="/profile" className="flex items-center pl-1" aria-label="Open profile">
          <UserAvatar
            name={currentUser?.name}
            photoURL={currentUser?.photoURL}
            size="md"
            className="ring-2 ring-teal-700/15 dark:ring-teal-400/20"
          />
        </NavLink>
      </div>
    </header>
  );
};
