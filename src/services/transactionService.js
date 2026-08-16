import { 
  db, 
  auth, 
  isFirebaseConfigured, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs, 
  orderBy, 
  onSnapshot,
  limit
} from '../firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

/**
 * Resolve the authenticated Firebase UID and ensure an ID token is ready
 * so Firestore rules see request.auth after sign-out → sign-in.
 */
const getAuthenticatedUserId = async (explicitUid) => {
  if (!isFirebaseConfigured || !auth || !db) {
    return null;
  }

  let uid = explicitUid || auth.currentUser?.uid || null;

  if (!uid) {
    try {
      if (typeof auth.authStateReady === 'function') {
        await auth.authStateReady();
      }
    } catch (error) {
      console.warn('[transactionService] authStateReady failed:', error);
    }
    uid = auth.currentUser?.uid || null;
  }

  if (!uid) {
    uid = await new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        unsubscribe();
        resolve(user?.uid ?? null);
      });
    });
  }

  // Force-refresh token after re-login so Firestore permission checks succeed.
  if (uid && auth.currentUser) {
    try {
      await auth.currentUser.getIdToken(true);
    } catch (error) {
      console.warn('[transactionService] getIdToken failed:', error);
    }
  }

  return uid;
};

const mapTransactionDocs = (querySnapshot) => {
  const txs = [];
  querySnapshot.forEach((docSnap) => {
    txs.push({ id: docSnap.id, ...docSnap.data() });
  });
  return txs;
};

const sortByDateDesc = (txs) => {
  return [...txs].sort((a, b) => {
    const dateA = String(a.date || a.createdAt || '');
    const dateB = String(b.date || b.createdAt || '');
    return dateB.localeCompare(dateA);
  });
};

export const fetchTransactions = async (explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    return [];
  }

  // Prefer ordered query (needs composite index). If the index is missing or
  // still building, fall back to an equality-only query and sort in memory.
  try {
    const orderedQuery = query(
      collection(db, 'transactions'),
      where('userId', '==', uid),
      orderBy('date', 'desc'),
      limit(200)
    );
    const orderedSnapshot = await getDocs(orderedQuery);
    return mapTransactionDocs(orderedSnapshot);
  } catch (orderedError) {
    const code = orderedError?.code || '';
    const message = String(orderedError?.message || '');
    const needsIndexFallback =
      code === 'failed-precondition' ||
      message.toLowerCase().includes('index') ||
      message.toLowerCase().includes('requires an index');

    console.warn('[fetchTransactions] Ordered query failed, trying fallback:', {
      code,
      message,
      uid,
      needsIndexFallback
    });

    try {
      const fallbackQuery = query(
        collection(db, 'transactions'),
        where('userId', '==', uid),
        limit(200)
      );
      const fallbackSnapshot = await getDocs(fallbackQuery);
      return sortByDateDesc(mapTransactionDocs(fallbackSnapshot));
    } catch (fallbackError) {
      console.error('[fetchTransactions] Fallback query failed:', {
        code: fallbackError?.code,
        message: fallbackError?.message,
        uid
      });
      throw new Error('Unable to load transactions right now. Please try again.');
    }
  }
};

export const subscribeTransactions = (onUpdate, explicitUid) => {
  const uid = explicitUid || auth?.currentUser?.uid || null;

  if (!uid || !db) {
    onUpdate([]);
    return () => {};
  }

  // Use equality-only query so subscription works without a composite index.
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', uid),
    limit(200)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    onUpdate(sortByDateDesc(mapTransactionDocs(snapshot)));
  }, (error) => {
    console.error('[subscribeTransactions] Firestore listener error:', error);
    onUpdate([]);
  });

  return unsubscribe;
};

export const addTransaction = async (transactionData, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to add transactions.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot save transactions.');
  }

  if (!transactionData || !transactionData.type || !transactionData.amount || !transactionData.date) {
    throw new Error('Transaction type, amount, and date are required.');
  }

  const category = transactionData.category || transactionData.source || 'Other';
  const newTx = {
    userId: uid,
    type: transactionData.type === 'income' ? 'income' : 'expense',
    amount: Number(transactionData.amount),
    category,
    date: transactionData.date,
    description: String(transactionData.description || '').trim(),
    createdAt: new Date().toISOString(),
    source: transactionData.source || category,
    paymentMethod: transactionData.paymentMethod || 'Cash',
    isRecurring: Boolean(transactionData.isRecurring),
    recurringInterval: transactionData.recurringInterval || 'monthly'
  };

  try {
    const docRef = await addDoc(collection(db, 'transactions'), newTx);
    return { id: docRef.id, ...newTx };
  } catch (error) {
    console.error('Error adding transaction:', error);
    throw new Error(error?.message || 'Failed to add transaction.');
  }
};

export const updateTransaction = async (transactionId, updatedFields, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to update transactions.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot update transactions.');
  }

  const fields = { ...updatedFields };
  if (fields.amount) {
    fields.amount = Number(fields.amount);
  }
  delete fields.userId;

  try {
    const docRef = doc(db, 'transactions', transactionId);
    await updateDoc(docRef, fields);
    return { id: transactionId, ...fields };
  } catch (error) {
    console.error('Error updating transaction:', error);
    throw new Error('Failed to update transaction: ' + error.message);
  }
};

export const deleteTransaction = async (transactionId, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to delete transactions.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot delete transactions.');
  }

  try {
    await deleteDoc(doc(db, 'transactions', transactionId));
    return true;
  } catch (error) {
    console.error('Error deleting transaction:', error);
    throw new Error('Failed to delete transaction: ' + error.message);
  }
};
