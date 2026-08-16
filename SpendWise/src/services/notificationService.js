import { 
  db, 
  auth, 
  isFirebaseConfigured, 
  collection, 
  addDoc, 
  updateDoc, 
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
    console.warn('[notificationService] authStateReady failed:', error);
  }

  return auth.currentUser?.uid ?? null;
};

export const fetchNotifications = async (explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    return [];
  }

  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', uid),
      limit(100)
    );
    const querySnapshot = await getDocs(q);
    const notifs = [];
    querySnapshot.forEach((docSnap) => {
      notifs.push({ id: docSnap.id, ...docSnap.data() });
    });
    return notifs;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw new Error('Unable to load notifications right now. Please try again.');
  }
};

export const markNotificationAsRead = async (notificationId, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to update notifications.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot update notifications.');
  }

  try {
    const docRef = doc(db, 'notifications', notificationId);
    await updateDoc(docRef, { read: true, userId: uid });
    return true;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw new Error('Failed to update notification: ' + error.message);
  }
};

export const createNotification = async (notificationData, explicitUid) => {
  const uid = await getAuthenticatedUserId(explicitUid);

  if (!uid) {
    throw new Error('You must be signed in to create notifications.');
  }

  if (!db) {
    throw new Error('Firebase is not configured. Cannot create notifications.');
  }

  const newNotif = {
    userId: uid,
    title: notificationData.title,
    message: notificationData.message,
    type: notificationData.type || 'info',
    read: false,
    createdAt: new Date().toISOString()
  };

  try {
    const docRef = await addDoc(collection(db, 'notifications'), newNotif);
    return { id: docRef.id, ...newNotif };
  } catch (error) {
    console.error('Error creating notification:', error);
    throw new Error('Failed to create notification: ' + error.message);
  }
};
