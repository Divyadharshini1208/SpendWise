import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ArrowLeftRight, Plus, User } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { to: '__add__', label: 'Add', icon: Plus, isAction: true },
  { to: '/profile', label: 'Profile', icon: User }
];

const navLinkClass = ({ isActive }) =>
  `flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-2 px-1 lg:px-4 py-1 lg:py-2 rounded-xl text-[10px] lg:text-xs font-semibold transition-colors min-w-0 flex-1 relative ${
    isActive ? 'text-[var(--sw-accent)]' : 'text-[var(--sw-muted)] hover:text-[var(--sw-accent)]'
  }`;

const iconWrapClass = (isActive) =>
  `flex items-center justify-center w-8 h-8 lg:w-7 lg:h-7 rounded-xl transition-colors ${
    isActive ? 'bg-[var(--sw-accent-soft)] text-[var(--sw-accent)]' : ''
  }`;

export const AppFooter = ({ onAddExpense }) => {
  const renderItem = (item, isDesktop = false) => {
    const Icon = item.icon;

    if (item.isAction) {
      return (
        <li key={item.label} className={`flex items-center justify-center flex-1 ${isDesktop ? '' : '-mt-1'}`}>
          <button
            type="button"
            onClick={onAddExpense}
            className={`flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-accent)] rounded-full lg:rounded-xl ${
              isDesktop
                ? 'px-4 py-2 bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-[var(--sw-on-accent)] shadow-md shadow-[var(--sw-accent-glow)] rounded-xl'
                : ''
            }`}
            aria-label="Add expense"
          >
            {isDesktop ? (
              <>
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span className="text-xs font-semibold">Add Expense</span>
              </>
            ) : (
              <>
                <span className="w-11 h-11 rounded-full bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] text-[var(--sw-on-accent)] flex items-center justify-center shadow-lg shadow-[var(--sw-accent-glow)] ring-4 ring-[var(--sw-bg)] transition-colors">
                  <Icon className="w-5 h-5" strokeWidth={2.5} />
                </span>
                <span className="mt-0.5 text-[10px] font-bold text-[var(--sw-accent)]">{item.label}</span>
              </>
            )}
          </button>
        </li>
      );
    }

    return (
      <li key={item.to} className="flex min-w-0 flex-1">
        <NavLink to={item.to} end={item.to !== '/profile'} className={navLinkClass}>
          {({ isActive }) => (
            <>
              <span className={iconWrapClass(isActive)}>
                <Icon className="w-5 h-5 lg:w-4 lg:h-4" strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span className="truncate max-w-full lg:max-w-none">{item.label}</span>
              {isActive && (
                <span className="hidden lg:block absolute bottom-1 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[var(--sw-accent)]" />
              )}
            </>
          )}
        </NavLink>
      </li>
    );
  };

  return (
    <>
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--sw-border)] bg-[var(--sw-surface)]/95 backdrop-blur-md shadow-[0_-4px_24px_rgba(0,0,0,0.3)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Primary"
      >
        <ul className="flex items-stretch h-[4.25rem] max-w-lg mx-auto px-2">
          {NAV_ITEMS.map((item) => renderItem(item, false))}
        </ul>
      </nav>

      <footer
        className="hidden lg:block fixed bottom-0 inset-x-0 z-40 border-t border-[var(--sw-border)] bg-[var(--sw-surface)]/95 backdrop-blur-md"
        aria-label="Primary"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <ul className="flex items-center justify-center gap-2 h-14 max-w-xl mx-auto">
            {NAV_ITEMS.map((item) => renderItem(item, true))}
          </ul>
        </div>
      </footer>
    </>
  );
};