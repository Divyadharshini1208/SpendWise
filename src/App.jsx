import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { FullPageLoading } from './components/Loading';
import { Navbar } from './components/Navbar';
import { AppFooter } from './components/AppFooter';
import { AiAssistantModal } from './components/AiAssistantModal';
import { ExpenseFormModal } from './components/ExpenseFormModal';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Analytics } from './pages/Analytics';
import { Goals } from './pages/Goals';
import { Profile, ProfileMyAccount, ProfilePersonalInfo, ProfileExport } from './pages/Profile';
import { ProfileBudget } from './pages/Budget';
import { Settings } from './pages/Settings';

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <FullPageLoading message="Authenticating session..." />;
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <FullPageLoading message="Authenticating session..." />;
  }

  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const MainLayout = ({ children }) => {
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const { toast, addTx } = useData();

  useEffect(() => {
    const openHelp = () => setAiModalOpen(true);
    window.addEventListener('spendwise:open-help', openHelp);
    return () => window.removeEventListener('spendwise:open-help', openHelp);
  }, []);

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[var(--sw-bg)] text-[var(--sw-text)] flex flex-col">
      {toast && (
        <div className="fixed top-4 right-4 z-[60] max-w-[calc(100vw-2rem)] animate-toast-in">
          <div className={`px-4 py-3 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-[var(--sw-danger)] text-white shadow-black/20'
              : toast.type === 'info'
              ? 'bg-[var(--sw-accent)] text-[var(--sw-on-accent)] shadow-black/20'
              : 'bg-[var(--sw-success)] text-white shadow-black/20'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <Navbar />

      <main className="flex-1 p-3 sm:p-4 md:p-6 max-w-6xl w-full mx-auto overflow-x-hidden sw-page">
        {children}
      </main>

      <AppFooter onAddExpense={() => setExpenseModalOpen(true)} />

      <AiAssistantModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />

      <ExpenseFormModal
        isOpen={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onSubmit={async (formData) => {
          await addTx(formData);
          setExpenseModalOpen(false);
        }}
      />
    </div>
  );
};

const AppRoutes = () => {
  const { loading } = useAuth();

  if (loading) {
    return <FullPageLoading message="Starting SpendWise..." />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute><MainLayout><Dashboard /></MainLayout></ProtectedRoute>} />
      <Route path="/transactions" element={<ProtectedRoute><MainLayout><Transactions /></MainLayout></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute><MainLayout><Analytics /></MainLayout></ProtectedRoute>} />
      <Route path="/goals" element={<ProtectedRoute><MainLayout><Goals /></MainLayout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><MainLayout><Settings /></MainLayout></ProtectedRoute>} />

      <Route path="/profile" element={<ProtectedRoute><MainLayout><Profile /></MainLayout></ProtectedRoute>}>
        <Route index element={<ProfileMyAccount />} />
        <Route path="personal" element={<ProfilePersonalInfo />} />
        <Route path="budget" element={<ProfileBudget />} />
        <Route path="export" element={<ProfileExport />} />
      </Route>

      <Route path="/budget" element={<Navigate to="/profile/budget" replace />} />
      <Route path="/expenses" element={<Navigate to="/transactions" replace />} />
      <Route path="/income" element={<Navigate to="/transactions" replace />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppRoutes />
      </DataProvider>
    </AuthProvider>
  );
}
