import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth, db, doc, getDoc } from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import {
  loginUser,
  registerUser,
  loginWithGoogle,
  logoutUser,
  sendResetEmail,
  updateUserProfile
} from '../services/authService';
import { getUserStorageKeys, readStoredJSON, writeStoredJSON, hasValidUid } from '../utils/storageUtils';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const THEME_KEY = 'spendwise_theme';
const VALID_THEMES = ['light', 'dark', 'system'];

const buildUserObject = (firebaseUser, savedProfile = {}) => ({
  uid: firebaseUser.uid || savedProfile.uid,
  name: savedProfile.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
  email: firebaseUser.email || savedProfile.email || '',
  photoURL: savedProfile.photoURL || firebaseUser.photoURL || '',
  monthlyBudget: Number(savedProfile.monthlyBudget) || 0,
  theme: savedProfile.theme || localStorage.getItem(THEME_KEY) || 'dark'
});

const resolveTheme = (preference) => {
  if (preference === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'dark';
  }
  return preference === 'dark' ? 'dark' : 'light';
};

// Dark is the default SpendWise experience
const DEFAULT_THEME = 'dark';

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [themePreference, setThemePreferenceState] = useState(() => {
    const stored = localStorage.getItem(THEME_KEY) || DEFAULT_THEME;
    return VALID_THEMES.includes(stored) ? stored : DEFAULT_THEME;
  });
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(themePreference));

  const applyTheme = useCallback((preference) => {
    const resolved = resolveTheme(preference);
    setResolvedTheme(resolved);
    document.documentElement.classList.toggle('dark', resolved === 'dark');
    document.documentElement.classList.toggle('light', resolved !== 'dark');
  }, []);

  useEffect(() => {
    applyTheme(themePreference);
    localStorage.setItem(THEME_KEY, themePreference);

    if (themePreference !== 'system') return undefined;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [themePreference, applyTheme]);

  useEffect(() => {
    if (!auth) {
      setCurrentUser(null);
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setAuthReady(true);
        return;
      }

      let savedProfile = {};

      // Prefer the per-user localStorage cache first so the profile renders
      // instantly before Firestore returns (and survives offline sessions).
      if (hasValidUid(firebaseUser.uid)) {
        const cachedProfile = readStoredJSON(getUserStorageKeys(firebaseUser.uid).profile, {});
        if (cachedProfile && typeof cachedProfile === 'object') {
          savedProfile = { ...savedProfile, ...cachedProfile };
        }
      }

      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        savedProfile = userDoc.exists() ? { ...savedProfile, ...userDoc.data() } : savedProfile;
      } catch (err) {
        console.warn('[AuthContext] Could not load Firestore profile:', err);
      }

      const userObj = buildUserObject(firebaseUser, savedProfile);
      setCurrentUser(userObj);

      // Persist the profile to the user's own key AFTER Firestore loads.
      if (hasValidUid(firebaseUser.uid)) {
        writeStoredJSON(getUserStorageKeys(firebaseUser.uid).profile, {
          uid: userObj.uid,
          name: userObj.name,
          email: userObj.email,
          photoURL: userObj.photoURL,
          monthlyBudget: userObj.monthlyBudget,
          theme: userObj.theme
        });
      }

      const savedTheme = savedProfile.theme;
      if (VALID_THEMES.includes(savedTheme)) {
        setThemePreferenceState(savedTheme);
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const setThemePreference = async (preference) => {
    if (!VALID_THEMES.includes(preference)) return;
    setThemePreferenceState(preference);
    localStorage.setItem(THEME_KEY, preference);
    if (currentUser) {
      try {
        await updateUserProfile(currentUser.uid, { theme: preference });
      } catch (err) {
        console.warn('[AuthContext] Could not save theme preference:', err);
      }
    }
  };

  const login = async (email, password) => {
    const profile = await loginUser(String(email).trim(), password);
    setCurrentUser(buildUserObject(
      { uid: profile.uid, email: profile.email, displayName: profile.name, photoURL: profile.photoURL },
      profile
    ));
    setAuthReady(true);
    return profile;
  };

  const register = async (name, email, password) => {
    const profile = await registerUser(name, String(email).trim(), password);
    setCurrentUser(buildUserObject(
      { uid: profile.uid, email: profile.email, displayName: profile.name, photoURL: profile.photoURL },
      profile
    ));
    setAuthReady(true);
    return profile;
  };

  const loginGoogle = async () => {
    const profile = await loginWithGoogle();
    setCurrentUser(buildUserObject(
      { uid: profile.uid, email: profile.email, displayName: profile.name, photoURL: profile.photoURL },
      profile
    ));
    setAuthReady(true);
    return profile;
  };

  const logout = async () => {
    // Sign out FIRST so the authenticated UID no longer resolves, then clear
    // only in-memory auth state. We intentionally do NOT clear per-user
    // localStorage keys (transactions, budget, profile, cash balance) and
    // do NOT call localStorage.clear() — user data must survive sign-out.
    setCurrentUser(null);
    try {
      await logoutUser();
    } catch (error) {
      console.warn('[AuthContext] logout failed:', error);
      throw error;
    }
  };

  const resetPassword = async (email) => {
    return await sendResetEmail(String(email).trim());
  };

  const updateProfile = async (updatedFields) => {
    if (!currentUser) return;
    const updated = await updateUserProfile(currentUser.uid, updatedFields);
    const merged = { ...currentUser, ...updated };
    setCurrentUser(merged);
    // Keep the per-UID localStorage profile cache in sync.
    if (hasValidUid(currentUser.uid)) {
      writeStoredJSON(getUserStorageKeys(currentUser.uid).profile, {
        uid: merged.uid,
        name: merged.name,
        email: merged.email,
        photoURL: merged.photoURL,
        monthlyBudget: merged.monthlyBudget,
        theme: merged.theme
      });
    }
    return updated;
  };

  const value = {
    currentUser,
    loading: !authReady,
    theme: resolvedTheme,
    themePreference,
    setThemePreference,
    login,
    register,
    loginGoogle,
    logout,
    resetPassword,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
