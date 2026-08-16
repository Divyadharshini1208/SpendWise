import { 
  auth, 
  db, 
  googleProvider, 
  isFirebaseConfigured, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  sendPasswordResetEmail as firebaseSendPasswordResetEmail, 
  signInWithPopup, 
  doc, 
  setDoc, 
  getDoc 
} from '../firebase/firebaseConfig';
import { getFriendlyAuthErrorMessage } from '../utils/validators';

/**
 * Build a user object from the Firebase Auth User without touching Firestore.
 * This is the fallback used when the Firestore profile sync fails, so that
 * a successful Firebase Auth login NEVER fails due to Firestore issues.
 */
const buildAuthFallbackProfile = (firebaseUser, extraFields = {}) => {
  const email = firebaseUser.email || '';
  return {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName || email.split('@')[0] || 'User',
    email,
    photoURL: firebaseUser.photoURL || '',
    monthlyBudget: 0,
    theme: 'light',
    ...extraFields
  };
};

/**
 * Create or update the user's Firestore profile document at users/{uid}.
 * Uses the Firebase Auth UID as the document ID and merges so we never
 * overwrite an existing profile (no duplicate user documents).
 *
 * This is best-effort: if Firestore fails, we return the profile built
 * from Firebase Auth data so the login itself still succeeds.
 */
const syncUserProfile = async (firebaseUser, profileFields = {}) => {
  const fallbackProfile = buildAuthFallbackProfile(firebaseUser, profileFields);

  if (!isFirebaseConfigured || !db) {
    return fallbackProfile;
  }

  try {
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const mergedProfile = {
      uid: firebaseUser.uid,
      ...profileFields,
      updatedAt: new Date().toISOString()
    };

    const existingDoc = await getDoc(userDocRef);
    if (existingDoc.exists()) {
      // Merge updates into the existing profile while preserving known fields.
      const combined = { ...existingDoc.data(), ...mergedProfile };
      await setDoc(userDocRef, mergedProfile, { merge: true });
      return combined;
    }

    // First-time profile creation — uid is the document ID.
    await setDoc(userDocRef, {
      ...mergedProfile,
      createdAt: new Date().toISOString()
    });
    return { ...mergedProfile, createdAt: new Date().toISOString() };
  } catch (error) {
    // CRITICAL: Never treat a failed Firestore sync as a failed login.
    // Firebase Auth has already authenticated the user — keep the session.
    console.warn('Firestore profile sync failed (continuing with Auth data):', error);
    return fallbackProfile;
  }
};

/**
 * Guard: without a working Firebase Auth instance we cannot authenticate
 * anyone. We will NOT fake sessions with localStorage/demo users.
 */
const assertFirebaseAuthReady = () => {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured. Add your Firebase credentials to the .env file (VITE_FIREBASE_*) to enable authentication.'
    );
  }
};

export const registerUser = async (name, email, password) => {
  assertFirebaseAuthReady();

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create the Firestore profile. If it fails, the Auth account was still
    // created and the user can log in — never throw here.
    return await syncUserProfile(user, {
      name,
      email: user.email,
      photoURL: user.photoURL || '',
      monthlyBudget: 0,
      theme: 'light'
    });
  } catch (error) {
    const friendly = new Error(getFriendlyAuthErrorMessage(error));
    friendly.code = error?.code;
    throw friendly;
  }
};

export const loginUser = async (email, password) => {
  assertFirebaseAuthReady();

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Only sync identity fields on login — never reset monthlyBudget/theme.
    return await syncUserProfile(user, {
      name: user.displayName || email.split('@')[0],
      email: user.email,
      photoURL: user.photoURL || ''
    });
  } catch (error) {
    // Preserve Firebase error code for friendly mapping.
    const friendly = new Error(getFriendlyAuthErrorMessage(error));
    friendly.code = error?.code;
    throw friendly;
  }
};

export const loginWithGoogle = async () => {
  assertFirebaseAuthReady();

  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    return await syncUserProfile(user, {
      name: user.displayName || 'User',
      email: user.email,
      photoURL: user.photoURL || ''
    });
  } catch (error) {
    const friendly = new Error(getFriendlyAuthErrorMessage(error));
    friendly.code = error?.code;
    throw friendly;
  }
};

export const sendResetEmail = async (email) => {
  assertFirebaseAuthReady();

  try {
    await firebaseSendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    const friendly = new Error(getFriendlyAuthErrorMessage(error));
    friendly.code = error?.code;
    throw friendly;
  }
};

export const logoutUser = async () => {
  if (isFirebaseConfigured && auth) {
    await firebaseSignOut(auth);
  }
};

export const updateUserProfile = async (uid, updatedFields) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Cannot update profile.');
  }

  try {
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, updatedFields, { merge: true });
    const userDoc = await getDoc(userDocRef);
    return userDoc.data();
  } catch (error) {
    throw new Error('Failed to update profile: ' + error.message);
  }
};
