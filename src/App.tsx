import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from '@/context/AppContext';
import { Layout } from '@/components/Layout';
import { ToastContainer } from '@/components/ui/Primitives';
import {
  SplashPage,
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  OAuthCallbackPage,
  FinancialSetupPage,
} from '@/pages/AuthPages';
import { DashboardPage } from '@/pages/DashboardPage';
import {
  AddTransactionPage,
  TransactionHistoryPage,
  TransactionDetailsPage,
  EditTransactionPage,
} from '@/pages/TransactionsPages';
import { CategoriesPage } from '@/pages/CategoriesPage';
import {
  BudgetOverviewPage,
  CreateBudgetPage,
  BudgetDetailsPage,
  EditBudgetPage,
  BudgetAlertsPage,
} from '@/pages/BudgetsPages';
import { AnalyticsPage, ReportsPage } from '@/pages/AnalyticsPages';
import {
  SavingsOverviewPage,
  CreateSavingsGoalPage,
  SavingsGoalDetailsPage,
} from '@/pages/SavingsPages';
import { PocketMoneyPage } from '@/pages/PocketMoneyPage';
import { SubscriptionsPage } from '@/pages/SubscriptionsPage';
import { CalendarPage } from '@/pages/CalendarPage';
import {
  UserProfilePage,
  SettingsPage,
  SecurityPrivacyPage,
  HelpSupportPage,
  NotFoundPage,
} from '@/pages/AccountPages';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useApp();
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0A0A0A] text-sm text-[#737373]">
        Loading CLARITY 2.0...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public / Auth */}
      <Route path="/" element={<SplashPage />} />
      <Route path="/welcome" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/auth/callback" element={<OAuthCallbackPage />} />
      <Route path="/setup" element={<FinancialSetupPage />} />

      {/* Dashboard */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

      {/* Transactions & Categories */}
      <Route path="/transactions" element={<ProtectedRoute><TransactionHistoryPage /></ProtectedRoute>} />
      <Route path="/transactions/new" element={<ProtectedRoute><AddTransactionPage /></ProtectedRoute>} />
      <Route path="/transactions/:id" element={<ProtectedRoute><TransactionDetailsPage /></ProtectedRoute>} />
      <Route path="/transactions/:id/edit" element={<ProtectedRoute><EditTransactionPage /></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><CategoriesPage /></ProtectedRoute>} />

      {/* Budgets */}
      <Route path="/budgets" element={<ProtectedRoute><BudgetOverviewPage /></ProtectedRoute>} />
      <Route path="/budgets/new" element={<ProtectedRoute><CreateBudgetPage /></ProtectedRoute>} />
      <Route path="/budgets/alerts" element={<ProtectedRoute><BudgetAlertsPage /></ProtectedRoute>} />
      <Route path="/budgets/:id" element={<ProtectedRoute><BudgetDetailsPage /></ProtectedRoute>} />
      <Route path="/budgets/:id/edit" element={<ProtectedRoute><EditBudgetPage /></ProtectedRoute>} />

      {/* Analytics & Reports */}
      <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
      <Route path="/insights" element={<Navigate to="/analytics" replace />} />
      <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />

      {/* Savings */}
      <Route path="/savings" element={<ProtectedRoute><SavingsOverviewPage /></ProtectedRoute>} />
      <Route path="/savings/new" element={<ProtectedRoute><CreateSavingsGoalPage /></ProtectedRoute>} />
      <Route path="/savings/:id" element={<ProtectedRoute><SavingsGoalDetailsPage /></ProtectedRoute>} />

      {/* Student Features */}
      <Route path="/pocket-money" element={<ProtectedRoute><PocketMoneyPage /></ProtectedRoute>} />
      <Route path="/subscriptions" element={<ProtectedRoute><SubscriptionsPage /></ProtectedRoute>} />
      <Route path="/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />

      {/* Account */}
      <Route path="/profile" element={<ProtectedRoute><UserProfilePage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="/security" element={<ProtectedRoute><SecurityPrivacyPage /></ProtectedRoute>} />
      <Route path="/help" element={<ProtectedRoute><HelpSupportPage /></ProtectedRoute>} />

      <Route path="*" element={<ProtectedRoute><NotFoundPage /></ProtectedRoute>} />
    </Routes>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
