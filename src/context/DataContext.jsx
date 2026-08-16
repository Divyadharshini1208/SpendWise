import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { auth } from '../firebase/firebaseConfig';
import { 
  fetchTransactions, 
  addTransaction as apiAddTx, 
  updateTransaction as apiUpdateTx, 
  deleteTransaction as apiDeleteTx 
} from '../services/transactionService';
import { fetchUserBudget, saveUserBudget } from '../services/budgetService';
import { fetchGoals, addGoal as apiAddGoal, updateGoal as apiUpdateGoal, deleteGoal as apiDeleteGoal } from '../services/goalService';
import { fetchNotifications, markNotificationAsRead as apiMarkRead, createNotification } from '../services/notificationService';
import { calculateTotals, calculateMonthlyMetrics } from '../utils/calculations';
import { generateFinancialInsights } from '../utils/insightsEngine';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const userUid = currentUser?.uid ?? null;
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudgetState] = useState({ monthlyLimit: 0, categoryLimits: {} });
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const lastLoadedUserRef = useRef(null);
  const sessionTokenRef = useRef(0);
  const prevUidRef = useRef(null);
  const retryCountRef = useRef(0);

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const clearDataState = useCallback(() => {
    setTransactions([]);
    setGoals([]);
    setNotifications([]);
    setBudgetState({ monthlyLimit: 0, categoryLimits: {} });
    setLoadingData(false);
    lastLoadedUserRef.current = null;
    sessionTokenRef.current += 1;
  }, []);

  const loadAllData = useCallback(async ({ force = false } = {}) => {
    if (loading) {
      setLoadingData(true);
      return;
    }

    if (!userUid) {
      clearDataState();
      return;
    }

    // Skip only when this user was already loaded successfully in this session.
    if (!force && lastLoadedUserRef.current === userUid) {
      setLoadingData(false);
      return;
    }

    const sessionToken = sessionTokenRef.current + 1;
    sessionTokenRef.current = sessionToken;
    setLoadingData(true);

    try {
      // Ensure Firestore has a fresh auth token after re-login, then load.
      if (auth?.currentUser) {
        await auth.currentUser.getIdToken(true);
      }

      const [txsData, budgetData, goalsData, notifsData] = await Promise.all([
        fetchTransactions(userUid),
        fetchUserBudget(userUid),
        fetchGoals(userUid),
        fetchNotifications(userUid)
      ]);

      if (sessionTokenRef.current !== sessionToken) {
        return;
      }

      setTransactions(txsData ?? []);
      if (budgetData) setBudgetState(budgetData);
      setGoals(goalsData ?? []);
      setNotifications(notifsData ?? []);
      lastLoadedUserRef.current = userUid;
      retryCountRef.current = 0;
    } catch (err) {
      if (sessionTokenRef.current !== sessionToken) {
        return;
      }

      const message = String(err?.message || 'Unable to load your data right now.');

      // Allow a future retry for the same user after auth/token settles.
      lastLoadedUserRef.current = null;

      if (retryCountRef.current < 1) {
        retryCountRef.current += 1;
        console.warn('[DataContext] Retrying data load after transient failure.', message);
        setLoadingData(false);
        window.setTimeout(() => {
          if (sessionTokenRef.current === sessionToken) {
            loadAllData({ force: true });
          }
        }, 800);
        return;
      }

      console.error('[DataContext] Error loading data:', message);
      showToast(message, 'error');
      setTransactions([]);
      setGoals([]);
      setNotifications([]);
    } finally {
      if (sessionTokenRef.current === sessionToken) {
        setLoadingData(false);
      }
    }
  }, [clearDataState, loading, showToast, userUid]);

  // Clear on sign-out; force reload whenever the signed-in uid appears/changes.
  useEffect(() => {
    if (loading) {
      setLoadingData(true);
      return;
    }

    if (!userUid) {
      prevUidRef.current = null;
      clearDataState();
      return;
    }

    const isNewSession = prevUidRef.current !== userUid;
    prevUidRef.current = userUid;

    if (isNewSession) {
      lastLoadedUserRef.current = null;
      retryCountRef.current = 0;
      loadAllData({ force: true });
      return;
    }

    loadAllData();
  }, [clearDataState, loadAllData, loading, userUid]);

  const totals = calculateTotals(transactions);
  const monthlyMetrics = calculateMonthlyMetrics(transactions, budget.monthlyLimit);
  const smartInsights = generateFinancialInsights(transactions, budget.monthlyLimit, 'INR');

  useEffect(() => {
    if (!currentUser || loadingData) return;

    if (monthlyMetrics.budgetStatus === 'exceeded') {
      const existingAlert = notifications.find(n => n.type === 'budget_exceeded');
      if (!existingAlert) {
        createNotification({
          title: 'Budget Exceeded!',
          message: `Your spending this month has exceeded your limit of ${budget.monthlyLimit}.`,
          type: 'budget_exceeded'
        }, userUid).then(newN => {
          if (newN) setNotifications(prev => [newN, ...prev]);
        }).catch(err => {
          console.warn('Could not create budget notification:', err.message);
        });
      }
    }
    // intentionally omit notifications to avoid recreate loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlyMetrics.budgetStatus, currentUser, loadingData, budget.monthlyLimit, userUid]);

  const addTx = async (txData) => {
    if (!currentUser) {
      throw new Error('You must be signed in to add transactions.');
    }
    try {
      const created = await apiAddTx(txData, userUid);
      setTransactions(prev => [created, ...prev]);
      showToast(`${txData.type === 'income' ? 'Income' : 'Expense'} added successfully!`, 'success');
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const updateTx = async (id, updatedFields) => {
    if (!currentUser) {
      throw new Error('You must be signed in to update transactions.');
    }
    try {
      const updated = await apiUpdateTx(id, updatedFields, userUid);
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updated } : t));
      showToast('Transaction updated successfully!', 'success');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const deleteTx = async (id) => {
    if (!currentUser) {
      throw new Error('You must be signed in to delete transactions.');
    }
    try {
      await apiDeleteTx(id, userUid);
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('Transaction deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const updateBudget = async (newLimit, categoryLimits = {}) => {
    if (!currentUser) {
      throw new Error('You must be signed in to update your budget.');
    }
    try {
      const payload = { monthlyLimit: Number(newLimit), categoryLimits };
      const updated = await saveUserBudget(payload, userUid);
      setBudgetState(updated);
      showToast('Monthly budget updated!', 'success');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const addGoal = async (goalData) => {
    if (!currentUser) {
      throw new Error('You must be signed in to create savings goals.');
    }
    try {
      const created = await apiAddGoal(goalData, userUid);
      setGoals(prev => [created, ...prev]);
      showToast('New savings goal created!', 'success');
      return created;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const updateGoal = async (id, updatedFields) => {
    if (!currentUser) {
      throw new Error('You must be signed in to update savings goals.');
    }
    try {
      const updated = await apiUpdateGoal(id, updatedFields, userUid);
      setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updated } : g));
      showToast('Savings goal updated!', 'success');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const deleteGoal = async (id) => {
    if (!currentUser) {
      throw new Error('You must be signed in to delete savings goals.');
    }
    try {
      await apiDeleteGoal(id, userUid);
      setGoals(prev => prev.filter(g => g.id !== id));
      showToast('Savings goal deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const markRead = async (id) => {
    if (!currentUser) return;
    try {
      await apiMarkRead(id, userUid);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.warn('Failed marking notification as read:', err.message);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const value = {
    transactions,
    budget,
    goals,
    notifications,
    unreadCount,
    totals,
    monthlyMetrics,
    smartInsights,
    loadingData,
    toast,
    showToast,
    refreshData: () => loadAllData({ force: true }),
    addTx,
    updateTx,
    deleteTx,
    updateBudget,
    addGoal,
    updateGoal,
    deleteGoal,
    markRead
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
