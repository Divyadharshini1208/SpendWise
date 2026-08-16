import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';
import { LoadingSpinner } from '../components/Loading';
import { PasswordInput } from '../components/PasswordInput';
import { isFirebaseConfigured } from '../firebase/firebaseConfig';

export const Login = () => {
  const { login, loginGoogle, currentUser, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const googleEnabled = isFirebaseConfigured;

  if (!loading && currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await login(trimmedEmail, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!googleEnabled) return;
    setIsSubmitting(true);
    setError('');
    try {
      await loginGoogle();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to sign in with Google. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[var(--sw-bg)] text-[var(--sw-text)]">
      <div className="w-full max-w-md space-y-5 bg-[var(--sw-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--sw-border)] shadow-[var(--sw-shadow-card)]">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-xl bg-[var(--sw-accent)] items-center justify-center text-[var(--sw-on-accent)] font-bold text-xl shadow-[var(--sw-shadow-btn)]">
            ₹
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--sw-heading)]">Welcome back to SpendWise</h2>
          <p className="text-sm text-[var(--sw-muted)]">
            Take control of your money.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[var(--sw-danger-soft)] border border-[var(--sw-danger)]/20 text-[var(--sw-danger)] text-xs font-medium text-center"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              required
              autoComplete="email"
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface-alt)] text-[var(--sw-text)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] disabled:opacity-60"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)]">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline shrink-0">
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || loading}
            className="w-full py-3 rounded-xl text-sm font-semibold text-[var(--sw-on-accent)] bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-[var(--sw-shadow-btn)]"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" />
                <span>Signing in…</span>
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--sw-border)]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[var(--sw-surface)] px-3 text-[var(--sw-faint)] font-semibold">Or continue with</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || loading || !googleEnabled}
          title={!googleEnabled ? 'Google sign-in requires Firebase configuration' : undefined}
          className="w-full py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-accent-soft)] hover:bg-[var(--sw-accent-muted)] text-xs font-semibold text-[var(--sw-text)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          <span>{googleEnabled ? 'Sign In with Google' : 'Google sign-in unavailable'}</span>
        </button>

        {!googleEnabled && (
          <p className="text-center text-[11px] text-[var(--sw-faint)]">
            Configure Firebase in your environment to enable Google authentication.
          </p>
        )}

        <p className="text-center text-xs text-[var(--sw-muted)] pt-1">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
};