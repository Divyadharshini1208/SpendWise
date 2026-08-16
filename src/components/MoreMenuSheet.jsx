import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Settings, Sparkles, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MoreMenuSheet = ({ isOpen, onClose, onOpenHelp, variant = 'mobile' }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogout = async () => {
    onClose();
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const navItems = [
    {
      label: 'Reports',
      icon: PieChart,
      action: () => {
        onClose();
        navigate('/analytics');
      }
    },
    {
      label: 'Settings',
      icon: Settings,
      action: () => {
        onClose();
        navigate('/settings');
      }
    },
    {
      label: 'Help',
      icon: Sparkles,
      action: () => {
        onClose();
        onOpenHelp?.();
      }
    }
  ];

  const items = variant === 'desktop'
    ? navItems.filter((item) => item.label === 'Help')
    : navItems;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center lg:justify-end lg:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-violet-950/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="Close menu"
      />

      <div
        className="relative w-full max-w-lg lg:max-w-xs mx-auto lg:mx-0 bg-white rounded-t-2xl lg:rounded-2xl border border-violet-100 shadow-2xl shadow-violet-900/10 animate-fade-in"
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-violet-100">
          <h3 className="text-sm font-bold text-violet-950">More options</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-violet-400 hover:text-violet-700 hover:bg-violet-50 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ul className="p-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={item.action}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-violet-900 hover:bg-violet-50 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  {item.label}
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <LogOut className="w-4 h-4" />
              </span>
              Logout
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
};
