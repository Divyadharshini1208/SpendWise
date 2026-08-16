import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from './UserAvatar';
import { formatDateFriendly } from '../utils/dateUtils';

export const Navbar = () => {
  const { currentUser } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const todayStr = formatDateFriendly(new Date());

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[var(--sw-surface)]/95 backdrop-blur-md border-b border-[var(--sw-border)] px-4 sm:px-6 flex items-center justify-between">
      <div className="min-w-0 flex items-center gap-3">
        <NavLink to="/dashboard" className="flex w-9 h-9 rounded-xl bg-[var(--sw-accent)] items-center justify-center text-[var(--sw-on-accent)] font-bold text-lg shrink-0 shadow-[var(--sw-shadow-btn)]">
          ₹
        </NavLink>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-[var(--sw-heading)] leading-tight truncate">
            {getGreeting()},{' '}
            <span className="text-[var(--sw-accent)]">{currentUser?.name?.split(' ')[0] || 'User'}</span>
          </h1>
          <p className="text-xs text-[var(--sw-muted)] hidden sm:block">{todayStr}</p>
        </div>
      </div>

      <NavLink to="/profile" className="flex items-center shrink-0" aria-label="Open profile">
        <UserAvatar
          name={currentUser?.name}
          photoURL={currentUser?.photoURL}
          size="md"
          className="ring-2 ring-[var(--sw-border-strong)]"
        />
      </NavLink>
    </header>
  );
};