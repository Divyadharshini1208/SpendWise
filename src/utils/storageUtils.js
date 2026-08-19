/**
 * Per-user localStorage persistence helpers for SpendWise.
 *
 * All SpendWise data is namespaced by the authenticated Firebase UID so that
 * different users never share or leak data. Signing out NEVER clears these
 * keys — only authentication/session state is cleared.
 */

const PREFIX = 'spendwise';

/**
 * Build the localStorage keys for a given user UID.
 * @param {string} uid - Firebase Authentication UID
 * @returns {{ transactions: string, budget: string, profile: string, cashBalance: string }}
 */
export const getUserStorageKeys = (uid) => ({
  transactions: `${PREFIX}_transactions_${uid}`,
  budget: `${PREFIX}_budget_${uid}`,
  profile: `${PREFIX}_profile_${uid}`,
  cashBalance: `${PREFIX}_cashbalance_${uid}`
});

/**
 * Safely read and parse a JSON value from localStorage.
 * Never throws — returns `fallback` on any failure.
 * @param {string} key
 * @param {*} fallback
 * @returns {*}
 */
export const readStoredJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storageUtils] Failed to read localStorage key "${key}":`, err);
    return fallback;
  }
};

/**
 * Safely write a JSON-serializable value to localStorage.
 * Never throws.
 * @param {string} key
 * @param {*} value
 */
export const writeStoredJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[storageUtils] Failed to write localStorage key "${key}":`, err);
  }
};

/**
 * Safely remove a key from localStorage.
 * @param {string} key
 */
export const removeStoredKey = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storageUtils] Failed to remove localStorage key "${key}":`, err);
  }
};

/**
 * Check whether a UID is present before touching per-user storage.
 * @param {string|null} uid
 * @returns {boolean}
 */
export const hasValidUid = (uid) => Boolean(uid && typeof uid === 'string' && uid.length > 0);