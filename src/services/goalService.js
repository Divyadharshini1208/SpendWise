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
  limit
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
    console.warn('[goalService] authStateReady failed:', error);
  }

  return auth.currentUser?.uid ?? null;
};

export const fetchGoals = async (explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    return [];
  }

  try {
    const q = query(
      collection(db, 'goals'),
      where('userId', '==', uid),
      limit(100)
    );
    const querySnapshot = await getDocs(q);
    const goals = [];
    querySnapshot.forEach((docSnap) => {
      goals.push({ id: docSnap.id, ...docSnap.data() });
    });
    return goals;
  } catch (error) {
    console.error('Error fetching goals:', error);
    throw new Error('Unable to load savings goals right now. Please try again.');
  }
};

export const addGoal = async (goalData, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to create a savings goal.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot save savings goals.');
  }

  const newGoal = {
    userId: uid,
    name: goalData.name,
    targetAmount: Number(goalData.targetAmount),
    currentAmount: Number(goalData.currentAmount || 0),
    targetDate: goalData.targetDate,
    category: goalData.category || 'General',
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(collection(db, 'goals'), newGoal);
    return { id: docRef.id, ...newGoal };
  } catch (error) {
    console.error('Error adding goal:', error);
    throw new Error('Failed to add savings goal: ' + error.message);
  }
};

export const updateGoal = async (goalId, updatedFields, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to update savings goals.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot update savings goals.');
  }

  const fields = { ...updatedFields };
  if (fields.targetAmount) fields.targetAmount = Number(fields.targetAmount);
  if (fields.currentAmount !== undefined) fields.currentAmount = Number(fields.currentAmount);
  delete fields.userId;

  try {
    const docRef = doc(db, 'goals', goalId);
    await updateDoc(docRef, fields);
    return { id: goalId, ...fields };
  } catch (error) {
    console.error('Error updating goal:', error);
    throw new Error('Failed to update savings goal: ' + error.message);
  }
};

export const deleteGoal = async (goalId, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to delete savings goals.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot delete savings goals.');
  }

  try {
    await deleteDoc(doc(db, 'goals', goalId));
    return true;
  } catch (error) {
    console.error('Error deleting goal:', error);
    throw new Error('Failed to delete savings goal: ' + error.message);
  }
};
