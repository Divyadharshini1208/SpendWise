import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';
import { LoadingSpinner } from '../components/Loading';

export const ForgotPassword = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setMessage('');
    try {
      await resetPassword(email);
      setMessage('Password reset instructions have been sent to your email address.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 bg-[#f5f3ff] text-[var(--sw-text)]">
      <div className="w-full max-w-md space-y-5 sm:space-y-6 bg-white p-5 sm:p-8 rounded-2xl border border-[var(--sw-border)] shadow-[var(--sw-shadow-card)]">
        <div className="text-center">
          <div className="inline-flex w-11 h-11 rounded-xl bg-[var(--sw-accent)] items-center justify-center text-white font-bold text-lg mb-2 shadow-[var(--sw-shadow-btn)]">
            ₹
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--sw-heading)]">Reset Password</h2>
          <p className="mt-1 text-xs font-semibold text-[var(--sw-muted)]">
            Enter your email to receive a password reset link
          </p>
        </div>

        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold text-center">
            {message}
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--sw-muted)] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              required
              className="w-full px-4 py-3 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text)] text-sm font-medium focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl text-sm font-bold text-white bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] shadow-[var(--sw-shadow-btn)] transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Send Reset Link'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--sw-muted)]">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
};