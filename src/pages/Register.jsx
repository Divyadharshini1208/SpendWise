import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validateRegistration } from '../utils/validators';
import { LoadingSpinner } from '../components/Loading';
import { PasswordInput } from '../components/PasswordInput';

export const Register = () => {
  const { register, currentUser, loading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!loading && currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateRegistration(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(formData.name, formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2.5 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface-alt)] text-[var(--sw-text)] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)]';

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--sw-bg)] text-[var(--sw-text)]">
      <div className="w-full max-w-md space-y-5 bg-[var(--sw-surface)] p-6 sm:p-8 rounded-2xl border border-[var(--sw-border)] shadow-[var(--sw-shadow-card)]">
        <div className="text-center">
          <div className="inline-flex w-11 h-11 rounded-xl bg-[var(--sw-accent)] items-center justify-center text-[var(--sw-on-accent)] font-bold text-lg mb-2 shadow-[var(--sw-shadow-btn)]">
            ₹
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[var(--sw-heading)]">Create your account</h2>
          <p className="mt-1 text-sm text-[var(--sw-muted)]">
            Start managing your personal expenses today
          </p>
        </div>

        {errors.submit && (
          <div className="p-3 rounded-xl bg-[var(--sw-danger-soft)] border border-[var(--sw-danger)]/20 text-[var(--sw-danger)] text-xs font-medium text-center">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="register-name" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Full Name *
            </label>
            <input
              id="register-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Alex Johnson"
              className={inputClass}
            />
            {errors.name && <p className="text-xs text-[var(--sw-danger)] mt-1 font-medium">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Email Address *
            </label>
            <input
              id="register-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="alex@example.com"
              autoComplete="email"
              className={inputClass}
            />
            {errors.email && <p className="text-xs text-[var(--sw-danger)] mt-1 font-medium">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Password (min 6 characters) *
            </label>
            <PasswordInput
              id="register-password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'register-password-error' : undefined}
            />
            {errors.password && (
              <p id="register-password-error" className="text-xs text-[var(--sw-danger)] mt-1 font-medium">{errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="register-confirm" className="block text-xs font-semibold uppercase tracking-wider text-[var(--sw-muted)] mb-1.5">
              Confirm Password *
            </label>
            <PasswordInput
              id="register-confirm"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
            />
            {errors.confirmPassword && (
              <p id="register-confirm-error" className="text-xs text-[var(--sw-danger)] mt-1 font-medium">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-[var(--sw-on-accent)] bg-[var(--sw-accent)] hover:bg-[var(--sw-accent-hover)] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shadow-[var(--sw-shadow-btn)]"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-[var(--sw-muted)]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[var(--sw-accent)] hover:text-[var(--sw-accent-hover)] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};