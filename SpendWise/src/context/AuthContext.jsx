import React, { createContext, useContext, useState, useEffect } from 'react';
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

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const buildUserObject = (firebaseUser, savedProfile = {}) => ({
  uid: firebaseUser.uid || savedProfile.uid,
  name: savedProfile.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
  email: firebaseUser.email || savedProfile.email || '',
  photoURL: savedProfile.photoURL || firebaseUser.photoURL || '',
  monthlyBudget: Number(savedProfile.monthlyBudget) || 0,
  theme: savedProfile.theme || localStorage.getItem('spendwise_theme') || 'light'
});

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  // Only true while Firebase restores the initial session — never during Sign In clicks.
  const [authReady, setAuthReady] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('spendwise_theme') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('spendwise_theme', theme);
  }, [theme]);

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
      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        savedProfile = userDoc.exists() ? userDoc.data() : {};
      } catch (err) {
        console.warn('[AuthContext] Could not load Firestore profile:', err);
      }

      const userObj = buildUserObject(firebaseUser, savedProfile);
      setCurrentUser(userObj);
      setTheme((prev) => savedProfile.theme || prev || 'light');
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    const profile = await loginUser(String(email).trim(), password);
    // Set user immediately so navigation/protected routes work without
    // waiting for a second onAuthStateChanged cycle.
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
    setCurrentUser((prev) => ({ ...prev, ...updated }));
    if (updated.theme) setTheme(updated.theme);
    return updated;
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (currentUser) {
      updateProfile({ theme: nextTheme }).catch(() => {});
    }
  };

  const value = {
    currentUser,
    // Keep `loading` for existing consumers = initial auth restore only
    loading: !authReady,
    theme,
    toggleTheme,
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
