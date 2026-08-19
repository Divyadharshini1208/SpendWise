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
import { fetchInitialCashBalance, saveInitialCashBalance } from '../services/cashService';
import { fetchGoals, addGoal as apiAddGoal, updateGoal as apiUpdateGoal, deleteGoal as apiDeleteGoal } from '../services/goalService';
import { fetchNotifications, markNotificationAsRead as apiMarkRead, createNotification } from '../services/notificationService';
import { calculateTotals, calculateMonthlyMetrics, calculateCashBalance, calculateBankBalance, calculateDashboardMetrics } from '../utils/calculations';
import { generateFinancialInsights } from '../utils/insightsEngine';
import { getUserStorageKeys, readStoredJSON, writeStoredJSON, hasValidUid } from '../utils/storageUtils';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const userUid = currentUser?.uid ?? null;
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudgetState] = useState({ monthlyLimit: 0, categoryLimits: {} });
  const [initialCashBalance, setInitialCashBalanceState] = useState(0);
  const [goals, setGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const lastLoadedUserRef = useRef(null);
  const sessionTokenRef = useRef(0);
  const prevUidRef = useRef(null);
  const retryCountRef = useRef(0);
  // True once the current user's persisted localStorage data has been restored.
  const localDataLoadedRef = useRef(false);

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
    setInitialCashBalanceState(0);
    setLoadingData(false);
    lastLoadedUserRef.current = null;
    localDataLoadedRef.current = false;
    sessionTokenRef.current += 1;
  }, []);

  /**
   * Restore the current user's localStorage data into React state BEFORE any
   * persistence effect runs, so an empty array/object never clobbers data that
   * was saved on disk. If a key does not exist, initialize with empty values.
   */
  const restoreLocalData = useCallback(() => {
    if (!hasValidUid(userUid)) {
      localDataLoadedRef.current = false;
      return;
    }

    const keys = getUserStorageKeys(userUid);
    const storedTxs = readStoredJSON(keys.transactions, []);
    if (Array.isArray(storedTxs) && storedTxs.length > 0) {
      setTransactions(storedTxs);
    }

    const storedBudget = readStoredJSON(keys.budget, null);
    if (storedBudget && typeof storedBudget === 'object') {
      setBudgetState({
        monthlyLimit: Number(storedBudget.monthlyLimit) || 0,
        categoryLimits: storedBudget.categoryLimits || {}
      });
    }

    const storedCash = readStoredJSON(keys.cashBalance, null);
    if (storedCash != null) {
      setInitialCashBalanceState(Number(storedCash) || 0);
    }

    // Local cache fully restored — safe for persistence effects to run.
    localDataLoadedRef.current = true;
  }, [userUid]);

  const loadAllData = useCallback(async ({ force = false } = {}) => {
    if (loading) {
      setLoadingData(true);
      return;
    }

    if (!userUid) {
      clearDataState();
      return;
    }

    // Always restore the cached copy so the dashboard renders instantly and
    // asynchronous Firestore fetches never appear as "empty data".
    restoreLocalData();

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

      const [txsData, budgetData, cashData, goalsData, notifsData] = await Promise.all([
        fetchTransactions(userUid),
        fetchUserBudget(userUid),
        fetchInitialCashBalance(userUid),
        fetchGoals(userUid),
        fetchNotifications(userUid)
      ]);

      if (sessionTokenRef.current !== sessionToken) {
        return;
      }

      const nextTxs = Array.isArray(txsData) ? txsData : [];
      const nextBudget = budgetData && typeof budgetData === 'object'
        ? { monthlyLimit: Number(budgetData.monthlyLimit) || 0, categoryLimits: budgetData.categoryLimits || {} }
        : { monthlyLimit: 0, categoryLimits: {} };
      const nextCash = Number(cashData) || 0;

      let mergedTxs = nextTxs;
      const localTxs = readStoredJSON(getUserStorageKeys(userUid).transactions, []);
      if (localDataLoadedRef.current && Array.isArray(localTxs) && localTxs.length > 0 && nextTxs.length > 0) {
        // Prefer the richer source. Firestore is the source of truth when it
        // returns data; if it returns empty but the local cache has data (e.g.
        // offline), keep the cached copy.
        mergedTxs = nextTxs.length > 0 ? nextTxs : localTxs;
      } else if (!localDataLoadedRef.current && nextTxs.length > 0) {
        mergedTxs = nextTxs;
      }

      setTransactions(mergedTxs);
      setBudgetState(nextBudget);
      setInitialCashBalanceState(nextCash);
      setGoals(goalsData ?? []);
      setNotifications(notifsData ?? []);
      lastLoadedUserRef.current = userUid;
      retryCountRef.current = 0;

      // Successfully loaded from Firestore — refresh the local cache.
      const keys = getUserStorageKeys(userUid);
      writeStoredJSON(keys.transactions, mergedTxs);
      writeStoredJSON(keys.budget, nextBudget);
      writeStoredJSON(keys.cashBalance, nextCash);
      localDataLoadedRef.current = true;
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
      // Keep the localStorage-restored data visible instead of showing empty.
      if (!localDataLoadedRef.current) {
        setTransactions([]);
        setGoals([]);
        setNotifications([]);
      }
    } finally {
      if (sessionTokenRef.current === sessionToken) {
        setLoadingData(false);
      }
    }
  }, [clearDataState, loading, restoreLocalData, showToast, userUid]);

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
  const cashBalance = calculateCashBalance(transactions, initialCashBalance);
  const bankBalance = calculateBankBalance(transactions);
  const monthlyMetrics = calculateMonthlyMetrics(transactions, budget.monthlyLimit);
  const dashboardMetrics = calculateDashboardMetrics(transactions, budget.monthlyLimit);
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

  // Persist the current user's data to per-UID localStorage keys. The guard
  // `localDataLoadedRef.current` ensures we NEVER overwrite existing storage
  // with an empty state before the user's cached data has been restored.
  useEffect(() => {
    if (!hasValidUid(userUid) || !localDataLoadedRef.current) return;
    const keys = getUserStorageKeys(userUid);
    writeStoredJSON(keys.transactions, transactions);
  }, [transactions, userUid]);

  useEffect(() => {
    if (!hasValidUid(userUid) || !localDataLoadedRef.current) return;
    const keys = getUserStorageKeys(userUid);
    writeStoredJSON(keys.budget, budget);
  }, [budget, userUid]);

  useEffect(() => {
    if (!hasValidUid(userUid) || !localDataLoadedRef.current) return;
    const keys = getUserStorageKeys(userUid);
    writeStoredJSON(keys.cashBalance, initialCashBalance);
  }, [initialCashBalance, userUid]);

  const addTx = async (txData) => {
    if (!currentUser) {
      throw new Error('You must be signed in to add transactions.');
    }
    try {
      const created = await apiAddTx(txData, userUid);
      // Build the final array from the latest server result so persistence
      // and UI always use the same transaction list (no stale state).
      const nextTransactions = [created, ...transactions];
      setTransactions(nextTransactions);
      // Persist immediately using the same final array.
      if (hasValidUid(userUid) && localDataLoadedRef.current) {
        writeStoredJSON(getUserStorageKeys(userUid).transactions, nextTransactions);
      }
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
      const nextTransactions = transactions.map(t => t.id === id ? { ...t, ...updated } : t);
      setTransactions(nextTransactions);
      if (hasValidUid(userUid) && localDataLoadedRef.current) {
        writeStoredJSON(getUserStorageKeys(userUid).transactions, nextTransactions);
      }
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
      const nextTransactions = transactions.filter(t => t.id !== id);
      setTransactions(nextTransactions);
      if (hasValidUid(userUid) && localDataLoadedRef.current) {
        writeStoredJSON(getUserStorageKeys(userUid).transactions, nextTransactions);
      }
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
      if (hasValidUid(userUid) && localDataLoadedRef.current) {
        writeStoredJSON(getUserStorageKeys(userUid).budget, updated);
      }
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

  const setInitialCashBalance = async (amount) => {
    if (!currentUser) {
      throw new Error('You must be signed in to set your cash balance.');
    }
    try {
      const updated = await saveInitialCashBalance(amount, userUid);
      const numeric = Number(amount) || 0;
      setInitialCashBalanceState(numeric);
      if (hasValidUid(userUid) && localDataLoadedRef.current) {
        writeStoredJSON(getUserStorageKeys(userUid).cashBalance, numeric);
      }
      showToast('Initial cash balance saved!', 'success');
      return updated;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const value = {
    transactions,
    budget,
    initialCashBalance,
    cashBalance,
    bankBalance,
    dashboardMetrics,
    totalBalance: dashboardMetrics.totalBalance,
    budgetLeft: dashboardMetrics.budgetLeft,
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
    setInitialCashBalance,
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