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
    console.warn('[budgetService] authStateReady failed:', error);
  }

  return auth.currentUser?.uid ?? null;
};

export const fetchUserBudget = async (explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    return { userId: null, monthlyLimit: 0, categoryLimits: {} };
  }

  try {
    const docRef = doc(db, 'budgets', uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    }

    return { userId: uid, monthlyLimit: 0, categoryLimits: {} };
  } catch (error) {
    console.error('[fetchUserBudget] Error:', {
      code: error.code,
      message: error.message,
      uid: uid
    });
    throw new Error('Unable to load budget right now. Please try again.');
  }
};

export const saveUserBudget = async (budgetData, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to save your budget.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot save budget.');
  }

  const budgetPayload = {
    userId: uid,
    monthlyLimit: Number(budgetData.monthlyLimit) || 0,
    categoryLimits: budgetData.categoryLimits || {},
    updatedAt: new Date().toISOString()
  };

  try {
    const docRef = doc(db, 'budgets', uid);
    await setDoc(docRef, budgetPayload, { merge: true });
    return budgetPayload;
  } catch (error) {
    console.error('Error saving budget:', error);
    throw new Error('Failed to save budget: ' + error.message);
  }
};
