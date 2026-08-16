import React from 'react';

export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className={`inline-block animate-spin rounded-full border-violet-600 border-t-transparent ${sizeClasses[size] || sizeClasses.md} ${className}`} role="status">
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export const FullPageLoading = ({ message = 'Loading SpendWise...' }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--sw-bg)] text-slate-800 dark:text-violet-100">
      <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-xl mb-4 shadow-sm shadow-violet-600/20">
        ₹
      </div>
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="p-5 rounded-2xl bg-white border border-violet-100 animate-pulse space-y-4">
      <div className="flex justify-between items-center">
        <div className="h-4 bg-violet-100 rounded w-1/3" />
        <div className="w-8 h-8 bg-violet-100 rounded-full" />
      </div>
      <div className="h-8 bg-violet-100 rounded w-1/2" />
      <div className="h-3 bg-violet-100 rounded w-2/3" />
    </div>
  );
};
