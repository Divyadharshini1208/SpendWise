import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ArrowLeftRight, Plus, PieChart, User } from 'lucide-react';

const items = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { to: '__add__', label: 'Add', icon: Plus, isAction: true },
  { to: '/analytics', label: 'Analytics', icon: PieChart },
  { to: '/profile', label: 'Profile', icon: User }
];

/**
 * Fixed mobile bottom navigation (app-style footer).
 * Hidden on large screens where the sidebar is used.
 */
export const BottomNav = ({ onAddExpense }) => {
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95/95 backdrop-blur-md"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      aria-label="Primary"
    >
      <ul className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;

          if (item.isAction) {
            return (
              <li key={item.label} className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={onAddExpense}
                  className="flex flex-col items-center justify-center -mt-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-full"
                  aria-label="Add expense"
                >
                  <span className="w-12 h-12 rounded-full bg-violet-700 text-white flex items-center justify-center shadow-md shadow-violet-900/20">
                    <Icon className="w-5 h-5" strokeWidth={2.5} />
                  </span>
                  <span className="mt-1 text-[10px] font-semibold text-violet-800 dark:text-violet-300">
                    {item.label}
                  </span>
                </button>
              </li>
            );
          }

          return (
            <li key={item.to} className="flex">
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                    isActive
                      ? 'text-violet-800 dark:text-violet-300'
                      : 'text-slate-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex items-center justify-center w-8 h-8 rounded-xl ${
                        isActive
                          ? 'bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300'
                          : ''
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 2} />
                    </span>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
