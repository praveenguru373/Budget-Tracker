import React, { useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  BarChart3,
  PiggyBank,
  Wallet,
  CreditCard,
  CalendarDays,
  FileText,
  HelpCircle,
  Settings,
  User,
  LogOut,
  Bell,
  Plus,
  Moon,
  Sun,
  Menu,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { cn, formatMonthLabel, getRecentMonthKeys } from '@/lib/utils';

const ALL_MENU_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ReceiptText },
  { to: '/budgets', label: 'Budgets', icon: PieChart },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/savings', label: 'Savings Goals', icon: PiggyBank },
  { to: '/pocket-money', label: 'Pocket Money', icon: Wallet },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/calendar', label: 'Financial Calendar', icon: CalendarDays },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/help', label: 'Help & Support', icon: HelpCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/profile', label: 'Profile', icon: User },
];

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/transactions': 'Transactions',
  '/transactions/new': 'Add Transaction',
  '/categories': 'Categories',
  '/budgets': 'Budgets',
  '/budgets/new': 'Create Budget',
  '/budgets/alerts': 'Alerts',
  '/analytics': 'Analytics',
  '/savings': 'Savings Goals',
  '/savings/new': 'Create Goal',
  '/pocket-money': 'Pocket Money',
  '/subscriptions': 'Subscriptions',
  '/calendar': 'Calendar',
  '/reports': 'Reports',
  '/profile': 'Profile',
  '/settings': 'Settings',
  '/security': 'Security',
  '/help': 'Help',
};

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, selectedMonth, setSelectedMonth, notifications, darkMode, toggleDarkMode } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const monthKeys = getRecentMonthKeys(12);
  const pageTitle = ROUTE_TITLES[location.pathname] || 'Clarity 2.0';

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] dark:bg-[#050505] flex justify-center">
      {/* Mobile App Frame (468px max-width on all devices) */}
      <div className="w-full max-w-[468px] min-h-screen bg-white dark:bg-[#0A0A0A] border-x border-[#EAEAEA] dark:border-[#262626] flex flex-col relative shadow-sm">
        {/* Mobile App Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#EAEAEA] dark:bg-[#111111]/95 dark:border-[#262626]">
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F7F7] dark:bg-[#171717] dark:border-[#262626] dark:text-white shrink-0"
              >
                <Menu size={18} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#737373] leading-none">
                  CLARITY 2.0
                </p>
                <p className="text-sm font-bold text-[#111111] dark:text-white truncate mt-0.5">
                  {pageTitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <select
                aria-label="Select month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] px-2 py-1.5 text-[11px] font-semibold text-[#111111] focus:outline-none dark:bg-[#171717] dark:border-[#262626] dark:text-white"
              >
                {monthKeys.map((mk) => (
                  <option key={mk} value={mk}>
                    {formatMonthLabel(mk)}
                  </option>
                ))}
              </select>

              <button
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] dark:bg-[#171717] dark:border-[#262626] dark:text-white"
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              <Link
                to="/budgets/alerts"
                aria-label="Notifications"
                className="relative inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[#EAEAEA] bg-white text-[#111111] dark:bg-[#171717] dark:border-[#262626] dark:text-white"
              >
                <Bell size={15} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to="/profile"
                aria-label="User profile"
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#111111] text-white text-[11px] font-bold dark:bg-white dark:text-[#111111]"
              >
                {user?.avatar_initials || 'ST'}
              </Link>
            </div>
          </div>
        </header>

        {/* Scrollable Mobile Content */}
        <main className="flex-1 px-4 pt-4 pb-24">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>

        {/* Fixed Mobile Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[468px] z-40 bg-white/95 backdrop-blur border-t border-[#EAEAEA] px-2 py-1.5 flex items-center justify-around dark:bg-[#111111]/95 dark:border-[#262626]">
          <NavLink to="/dashboard" className={({ isActive }) => cn('flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold', isActive ? 'text-[#111111] dark:text-white' : 'text-[#737373]')}>
            <LayoutDashboard size={19} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/transactions" className={({ isActive }) => cn('flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold', isActive ? 'text-[#111111] dark:text-white' : 'text-[#737373]')}>
            <ReceiptText size={19} />
            <span>Activity</span>
          </NavLink>
          <Link to="/transactions/new" aria-label="Add Transaction" className="flex items-center justify-center w-12 h-12 -mt-5 rounded-full bg-[#111111] text-white shadow-lg ring-4 ring-white dark:bg-white dark:text-[#111111] dark:ring-[#0A0A0A]">
            <Plus size={22} />
          </Link>
          <NavLink to="/pocket-money" className={({ isActive }) => cn('flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold', isActive ? 'text-[#111111] dark:text-white' : 'text-[#737373]')}>
            <Wallet size={19} />
            <span>Pocket</span>
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => cn('flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold', isActive ? 'text-[#111111] dark:text-white' : 'text-[#737373]')}>
            <BarChart3 size={19} />
            <span>Analytics</span>
          </NavLink>
        </nav>
      </div>

      {/* Slide-Over Drawer Menu for All 12+ Sections */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex justify-center"
            onClick={() => setDrawerOpen(false)}
          >
            <div className="w-full max-w-[468px] relative h-full">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="w-72 h-full bg-white dark:bg-[#111111] p-4 flex flex-col justify-between overflow-y-auto shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-[#EAEAEA] dark:border-[#262626]">
                    <div>
                      <span className="font-bold text-sm block">CLARITY 2.0</span>
                      <span className="text-[11px] text-[#737373]">Take control of your money.</span>
                    </div>
                    <button onClick={() => setDrawerOpen(false)} className="p-1"><X size={18} /></button>
                  </div>
                  <div className="mt-3 flex flex-col gap-0.5">
                    {ALL_MENU_ITEMS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setDrawerOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium',
                              isActive ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]' : 'text-[#737373]'
                            )
                          }
                        >
                          <Icon size={17} />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#DC2626] mt-4"
                >
                  <LogOut size={17} /> Logout
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
