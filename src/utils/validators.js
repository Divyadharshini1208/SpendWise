/**
 * Validate email format
 * @param {string} email 
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Validate user registration input
 * @param {Object} formData 
 * @returns {Object} { isValid, errors }
 */
export const validateRegistration = ({ name, email, password, confirmPassword }) => {
  const errors = {};

  if (!name || name.trim() === '') {
    errors.name = 'Full name is required';
  }

  if (!email || !isValidEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Validate transaction form input
 * @param {Object} formData 
 * @returns {Object} { isValid, errors }
 */
export const validateTransaction = ({ amount, category, date, description }) => {
  const errors = {};
  const numAmount = Number(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  if (!category || category.trim() === '') {
    errors.category = 'Category or source is required';
  }

  if (!date) {
    errors.date = 'Date is required';
  }

  if (description && description.length > 200) {
    errors.description = 'Description cannot exceed 200 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Friendly Firebase Auth error message mapper
 * @param {Object} error 
 * @returns {string} User-friendly message
 */
export const getFriendlyAuthErrorMessage = (error) => {
  if (!error) return 'An unexpected error occurred. Please try again.';

  // loginUser wraps Firebase errors in Error(message) — recover the code when present.
  const code = error.code || error?.customData?.code || '';
  const rawMessage = String(error.message || '');

  // Prefer explicit Firebase codes when available.
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Invalid email or password.';
    case 'auth/weak-password':
      return 'Password is too weak. Please use at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'Google sign-in popup was blocked. Please allow popups and try again.';
    case 'auth/cancelled-popup-request':
      return 'The Google sign-in request was cancelled. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In. Add it in Firebase Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled. Enable it in Firebase Authentication → Sign-in method.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    default:
      break;
  }

  // Fallback: map common Firebase text when code was stripped by `new Error(...)`.
  const lower = rawMessage.toLowerCase();
  if (lower.includes('user-not-found') || lower.includes('no user record')) {
    return 'No account found with this email.';
  }
  if (lower.includes('wrong-password') || lower.includes('invalid-credential') || lower.includes('invalid credential')) {
    return 'Invalid email or password.';
  }
  if (lower.includes('too-many-requests') || lower.includes('too many')) {
    return 'Too many attempts. Please try again later.';
  }
  if (lower.includes('network-request-failed') || lower.includes('network')) {
    return 'Network error. Please check your internet connection.';
  }
  if (lower.includes('firebase is not configured')) {
    return rawMessage;
  }

  return 'Unable to sign in. Please try again.';
};
