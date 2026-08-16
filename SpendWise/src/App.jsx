import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { FullPageLoading } from './components/Loading';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { AiAssistantModal } from './components/AiAssistantModal';
import { ExpenseFormModal } from './components/ExpenseFormModal';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Analytics } from './pages/Analytics';
import { Goals } from './pages/Goals';
import { Profile } from './pages/Profile';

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

  return (
    <div className="min-h-screen min-h-[100dvh] bg-[#f7f8fa] dark:bg-[#0c0e12] text-slate-900 dark:text-zinc-100 flex transition-colors">
      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <div className={`px-4 py-3 rounded-xl text-xs font-semibold shadow-lg border flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-700'
              : toast.type === 'info'
              ? 'bg-sky-600 text-white border-sky-700'
              : 'bg-emerald-600 text-white border-emerald-700'
          }`}>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Desktop sidebar only */}
      <Sidebar onOpenAiModal={() => setAiModalOpen(true)} />

      <div className="flex-1 lg:pl-60 flex flex-col min-w-0 w-full overflow-x-hidden">
        <Navbar onOpenAiModal={() => setAiModalOpen(true)} />

        <main className="flex-1 p-3 sm:p-4 md:p-6 max-w-6xl w-full mx-auto overflow-x-hidden sw-page">
          {children}
        </main>
      </div>

      <BottomNav onAddExpense={() => setExpenseModalOpen(true)} />

      <AiAssistantModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
      />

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
      <Route path="/profile" element={<ProtectedRoute><MainLayout><Profile /></MainLayout></ProtectedRoute>} />

      <Route path="/expenses" element={<Navigate to="/transactions" replace />} />
      <Route path="/income" element={<Navigate to="/transactions" replace />} />
      <Route path="/budget" element={<Navigate to="/profile" replace />} />
      <Route path="/settings" element={<Navigate to="/profile" replace />} />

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
