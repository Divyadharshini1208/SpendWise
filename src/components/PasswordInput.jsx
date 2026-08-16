import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/**
 * Password input with show/hide toggle (eye icon inside the field).
 */
export const PasswordInput = ({
  id,
  name,
  value,
  onChange,
  placeholder = '••••••••',
  required = false,
  autoComplete,
  className = '',
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        className={`w-full px-4 py-2.5 pr-11 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-surface-alt)] text-[var(--sw-text)] text-sm font-medium placeholder:text-[var(--sw-faint)] focus:outline-none focus:ring-2 focus:ring-[var(--sw-focus-ring)] focus:border-[var(--sw-accent)] ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--sw-faint)] hover:text-[var(--sw-accent)] hover:bg-[var(--sw-accent-soft)] transition-colors"
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};