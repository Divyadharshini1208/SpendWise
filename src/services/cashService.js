import { 
  db, 
  auth, 
  isFirebaseConfigured, 
  doc, 
  setDoc, 
  getDoc 
} from '../firebase/firebaseConfig';

const getAuthenticatedUserId = async (explicitUid) => {
  if (explicitUid) {
    return explicitUid;
  }

  if (!isFirebaseConfigured || !auth || !db) {
    return null;
  }

  try {
    if (typeof auth.authStateReady === 'function') {
      await auth.authStateReady();
    }
  } catch (error) {
    console.warn('[cashService] authStateReady failed:', error);
  }

  return auth.currentUser?.uid ?? null;
};

export const fetchInitialCashBalance = async (explicitUid) => {
  const userId = await getAuthenticatedUserId(explicitUid);

  if (!userId) {
    return 0;
  }

  try {
    const docRef = doc(db, 'cashBalances', userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return Number(docSnap.data().initialCashBalance) || 0;
    }

    // Document not found — no saved initial cash balance yet.
    return 0;
  } catch (error) {
    console.error('[fetchInitialCashBalance] Error:', {
      code: error.code,
      message: error.message,
      uid: userId
    });

    // Default to 0 (zero) so the dashboard is usable even if loading the
    // initial-cash document fails. InitialCash will default to 0.
    return 0;
  }
};

export const saveInitialCashBalance = async (amount, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to save your cash balance.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot save cash balance.');
  }

  const payload = {
    userId: uid,
    initialCashBalance: Number(amount) || 0,
    updatedAt: new Date().toISOString()
  };

  try {
    const docRef = doc(db, 'cashBalances', uid);
    await setDoc(docRef, payload, { merge: true });
    return payload;
  } catch (error) {
    console.error('Error saving cash balance:', error);
    throw new Error('Failed to save cash balance: ' + error.message);
  }
};