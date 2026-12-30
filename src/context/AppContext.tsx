import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  AppNotification,
  Budget,
  CustomCategory,
  RecurringTransaction,
  SavingsContribution,
  SavingsGoal,
  Subscription,
  ToastMessage,
  Transaction,
  UserProfile,
} from '@/types';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { calculateBudgetMetrics } from '@/lib/calculations';
import {
  addFrequencyToDate,
  currentMonthKey,
  generateId,
  getInitials,
  getMonthBounds,
  roundCurrency,
  todayISO,
} from '@/lib/utils';

const STORAGE_PREFIX = 'clarity2_s_';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function seedTransactions(userId: string): Transaction[] {
  const mk = currentMonthKey();
  const day = (d: number) => `${mk}-${String(d).padStart(2, '0')}`;
  const now = new Date().toISOString();
  return [
    { id: generateId('tx'), user_id: userId, title: 'Monthly Pocket Money', type: 'income', amount: 3500, category: 'Pocket money', transaction_date: day(1), payment_method: 'Bank Transfer', description: 'Monthly allowance from family', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Campus Tutoring', type: 'income', amount: 1500, category: 'Part-time job', transaction_date: day(5), payment_method: 'UPI', description: 'Peer coding help', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Canteen Meals & Tea', type: 'expense', amount: 450, category: 'Food', transaction_date: todayISO(), payment_method: 'UPI', description: 'Daily college canteen meals', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Bus & Metro Pass', type: 'expense', amount: 280, category: 'Transportation', transaction_date: day(2), payment_method: 'UPI', description: 'Student travel pass', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Lab Manual & Prints', type: 'expense', amount: 320, category: 'Education', transaction_date: day(3), payment_method: 'Cash', description: 'Semester lab record', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Notebooks & Pens', type: 'expense', amount: 250, category: 'Shopping', transaction_date: day(4), payment_method: 'UPI', description: 'Stationery supplies', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Movie with Friends', type: 'expense', amount: 199, category: 'Entertainment', transaction_date: day(6), payment_method: 'UPI', description: 'Matinee student ticket', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Hostel Wi-Fi Share', type: 'expense', amount: 500, category: 'Accommodation', transaction_date: day(7), payment_method: 'UPI', description: 'Monthly room Wi-Fi split', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Pharmacy & Vitamins', type: 'expense', amount: 140, category: 'Healthcare', transaction_date: day(8), payment_method: 'Cash', description: 'Basic cold medicine', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Haircut & Grooming', type: 'expense', amount: 120, category: 'Personal care', transaction_date: day(9), payment_method: 'Cash', description: 'Monthly haircut', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Mobile Data Pack', type: 'expense', amount: 149, category: 'Bills', transaction_date: day(10), payment_method: 'UPI', description: 'Prepaid student recharge', created_at: now },
    { id: generateId('tx'), user_id: userId, title: 'Campus Xerox', type: 'expense', amount: 42, category: 'Other', transaction_date: day(11), payment_method: 'Cash', description: 'Assignment photocopies', created_at: now },
  ];
}

function seedBudgets(userId: string): Budget[] {
  const mk = currentMonthKey();
  const { start, end } = getMonthBounds(mk);
  return [
    {
      id: generateId('bd'),
      user_id: userId,
      name: 'Overall Monthly Budget',
      category: 'All',
      limit_amount: 4000,
      period: 'monthly',
      start_date: start,
      end_date: end,
      alert_threshold_pct: 75,
      rollover_enabled: false,
      created_at: new Date().toISOString(),
    },
    {
      id: generateId('bd'),
      user_id: userId,
      name: 'Food & Dining',
      category: 'Food',
      limit_amount: 1000,
      period: 'monthly',
      start_date: start,
      end_date: end,
      alert_threshold_pct: 75,
      rollover_enabled: true,
      created_at: new Date().toISOString(),
    },
    {
      id: generateId('bd'),
      user_id: userId,
      name: 'Transportation',
      category: 'Transportation',
      limit_amount: 500,
      period: 'monthly',
      start_date: start,
      end_date: end,
      alert_threshold_pct: 75,
      rollover_enabled: false,
      created_at: new Date().toISOString(),
    },
  ];
}

function seedGoals(userId: string): SavingsGoal[] {
  return [
    {
      id: generateId('sg'),
      user_id: userId,
      title: 'Study Headphones',
      category: 'Education',
      target_amount: 2500,
      current_amount: 1200,
      target_date: '2027-03-31',
      icon: 'laptop',
      color: '#111111',
      notes: 'Noise-cancelling headphones for library study',
      status: 'active',
      created_at: new Date().toISOString(),
    },
    {
      id: generateId('sg'),
      user_id: userId,
      title: 'Emergency Fund',
      category: 'Safety',
      target_amount: 3000,
      current_amount: 1000,
      target_date: '2027-04-30',
      icon: 'shield',
      color: '#16A34A',
      notes: 'Small student emergency cushion',
      status: 'active',
      created_at: new Date().toISOString(),
    },
  ];
}

function seedSubscriptions(userId: string): Subscription[] {
  const mk = currentMonthKey();
  return [
    {
      id: generateId('sub'),
      user_id: userId,
      name: 'Spotify Student',
      amount: 59,
      billing_frequency: 'monthly',
      next_billing_date: `${mk}-28`,
      category: 'Entertainment',
      payment_method: 'UPI',
      status: 'active',
      notes: 'Student discount plan',
      created_at: new Date().toISOString(),
    },
    {
      id: generateId('sub'),
      user_id: userId,
      name: 'Google One 100GB',
      amount: 130,
      billing_frequency: 'monthly',
      next_billing_date: `${mk}-25`,
      category: 'Education',
      payment_method: 'Card',
      status: 'active',
      notes: 'College project backups',
      created_at: new Date().toISOString(),
    },
  ];
}

interface StoredAccount {
  id: string;
  full_name: string;
  email: string;
}

interface AppContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  isDemoMode: boolean;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  activeBubbleId: string | null;
  setActiveBubbleId: (id: string | null) => void;
  transactions: Transaction[];
  customCategories: CustomCategory[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  contributions: SavingsContribution[];
  recurringTransactions: RecurringTransaction[];
  subscriptions: Subscription[];
  notifications: AppNotification[];
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  // Auth
  register: (fullName: string, email: string, password: string) => Promise<{ ok: boolean; error?: string; needsVerification?: boolean }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  // Transactions & Receipts
  addTransaction: (tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => Promise<Transaction>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  uploadReceipt: (file: File) => Promise<string>;
  // Categories
  addCustomCategory: (c: Omit<CustomCategory, 'id' | 'user_id' | 'is_default' | 'created_at'>) => Promise<void>;
  updateCustomCategory: (id: string, updates: Partial<CustomCategory>) => Promise<void>;
  deleteCustomCategory: (id: string) => Promise<{ ok: boolean; error?: string }>;
  // Budgets
  addBudget: (b: Omit<Budget, 'id' | 'user_id' | 'created_at'>) => Promise<Budget>;
  updateBudget: (id: string, updates: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  // Savings
  addSavingsGoal: (g: Omit<SavingsGoal, 'id' | 'user_id' | 'created_at'>) => Promise<SavingsGoal>;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => Promise<void>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  addContribution: (goalId: string, amount: number, type: 'deposit' | 'withdrawal', date: string, note: string) => Promise<void>;
  // Recurring
  addRecurring: (r: Omit<RecurringTransaction, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  updateRecurring: (id: string, updates: Partial<RecurringTransaction>) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  // Subscriptions
  addSubscription: (s: Omit<Subscription, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  updateSubscription: (id: string, updates: Partial<Subscription>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());
  const [activeBubbleId, setActiveBubbleId] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [contributions, setContributions] = useState<SavingsContribution[]>([]);
  const [recurringTransactions, setRecurringTransactions] = useState<RecurringTransaction[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => readLocal('dark_mode', false));

  const addToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    writeLocal('dark_mode', darkMode);
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // Budget threshold evaluator: 50%, 75%, 90%, 100%
  const evaluateBudgetAlerts = useCallback(
    (uid: string, currentBudgets: Budget[], currentTx: Transaction[]) => {
      const existing = readLocal<AppNotification[]>(`notifications_${uid}`, []);
      const newAlerts: AppNotification[] = [];
      for (const b of currentBudgets) {
        const m = calculateBudgetMetrics(b, currentTx);
        if (m.alertLevel === 'ok') continue;
        const severity = m.alertLevel;
        const label =
          m.alertLevel === 'critical'
            ? '100% Limit Reached'
            : m.alertLevel === 'high'
              ? '90% High Warning'
              : m.alertLevel === 'warning'
                ? '75% Warning'
                : '50% Milestone';
        const alreadyExists = existing.some(
          (n) => n.related_budget_id === b.id && n.severity === severity
        );
        if (!alreadyExists) {
          newAlerts.push({
            id: generateId('nt'),
            user_id: uid,
            title: `${b.name} — ${label}`,
            message: `You have used ${m.usagePct.toFixed(1)}% of your ${b.name} budget.`,
            severity,
            is_read: false,
            related_budget_id: b.id,
            created_at: new Date().toISOString(),
          });
        }
      }
      if (newAlerts.length > 0) {
        const merged = [...newAlerts, ...existing];
        setNotifications(merged);
        writeLocal(`notifications_${uid}`, merged);
      }
    },
    []
  );

  // Process due recurring transactions safely without duplicates
  const processDueRecurring = useCallback(
    (uid: string, recList: RecurringTransaction[], txList: Transaction[]) => {
      const today = todayISO();
      let updatedTx = [...txList];
      let changedTx = false;
      const updatedRec = recList.map((r) => {
        if (r.status !== 'active') return r;
        let nextDate = r.next_occurrence;
        let guard = 0;
        while (nextDate <= today && (!r.end_date || nextDate <= r.end_date) && guard < 12) {
          guard++;
          const exists = updatedTx.some(
            (t) => t.recurring_id === r.id && t.transaction_date === nextDate
          );
          if (!exists) {
            updatedTx.unshift({
              id: generateId('tx'),
              user_id: uid,
              title: r.title,
              type: r.type,
              amount: r.amount,
              category: r.category,
              transaction_date: nextDate,
              payment_method: r.payment_method,
              description: r.description || `Recurring (${r.frequency})`,
              recurring_id: r.id,
              created_at: new Date().toISOString(),
            });
            changedTx = true;
          }
          nextDate = addFrequencyToDate(nextDate, r.frequency);
        }
        return { ...r, next_occurrence: nextDate };
      });
      if (changedTx) {
        writeLocal(`transactions_${uid}`, updatedTx);
        writeLocal(`recurring_${uid}`, updatedRec);
      }
      return { updatedTx, updatedRec };
    },
    []
  );

  const loadUserDataLocal = useCallback(
    (profile: UserProfile) => {
      const uid = profile.id;
      let tx = readLocal<Transaction[] | null>(`transactions_${uid}`, null);
      if (!tx) {
        tx = seedTransactions(uid);
        writeLocal(`transactions_${uid}`, tx);
      }
      let bd = readLocal<Budget[] | null>(`budgets_${uid}`, null);
      if (!bd) {
        bd = seedBudgets(uid);
        writeLocal(`budgets_${uid}`, bd);
      }
      let sg = readLocal<SavingsGoal[] | null>(`goals_${uid}`, null);
      if (!sg) {
        sg = seedGoals(uid);
        writeLocal(`goals_${uid}`, sg);
      }
      let sub = readLocal<Subscription[] | null>(`subscriptions_${uid}`, null);
      if (!sub) {
        sub = seedSubscriptions(uid);
        writeLocal(`subscriptions_${uid}`, sub);
      }
      const cats = readLocal<CustomCategory[]>(`categories_${uid}`, []);
      const sc = readLocal<SavingsContribution[]>(`contributions_${uid}`, []);
      const rec = readLocal<RecurringTransaction[]>(`recurring_${uid}`, []);
      const nt = readLocal<AppNotification[]>(`notifications_${uid}`, []);

      const { updatedTx, updatedRec } = processDueRecurring(uid, rec, tx);
      setTransactions(updatedTx);
      setCustomCategories(cats);
      setBudgets(bd);
      setSavingsGoals(sg);
      setContributions(sc);
      setRecurringTransactions(updatedRec);
      setSubscriptions(sub);
      setNotifications(nt);
    },
    [processDueRecurring]
  );

  const loadUserDataSupabase = useCallback(async (uid: string) => {
    if (!supabase) return;
    const [txRes, catRes, bdRes, sgRes, scRes, recRes, subRes, ntRes] = await Promise.all([
      supabase.from('transactions').select('*').eq('user_id', uid).order('transaction_date', { ascending: false }),
      supabase.from('categories').select('*').or(`is_default.eq.true,user_id.eq.${uid}`),
      supabase.from('budgets').select('*').eq('user_id', uid),
      supabase.from('savings_goals').select('*').eq('user_id', uid),
      supabase.from('savings_contributions').select('*').eq('user_id', uid).order('contribution_date', { ascending: false }),
      supabase.from('recurring_transactions').select('*').eq('user_id', uid),
      supabase.from('subscriptions').select('*').eq('user_id', uid),
      supabase.from('notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
    ]);
    if (txRes.data) setTransactions(txRes.data as Transaction[]);
    if (catRes.data) setCustomCategories(catRes.data as CustomCategory[]);
    if (bdRes.data) setBudgets(bdRes.data as Budget[]);
    if (sgRes.data) setSavingsGoals(sgRes.data as SavingsGoal[]);
    if (scRes.data) setContributions(scRes.data as SavingsContribution[]);
    if (recRes.data) setRecurringTransactions(recRes.data as RecurringTransaction[]);
    if (subRes.data) setSubscriptions(subRes.data as Subscription[]);
    if (ntRes.data) setNotifications(ntRes.data as AppNotification[]);
  }, []);

  useEffect(() => {
    async function init() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser) {
          const { data: prof } = await supabase.from('profiles').select('*').eq('id', sessionUser.id).single();
          if (prof) {
            setUser(prof as UserProfile);
            await loadUserDataSupabase(sessionUser.id);
          }
        }
        const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user && supabase) {
            const { data: prof } = await supabase.from('profiles').select('*').eq('id', session.user.id).single();
            if (prof) {
              setUser(prof as UserProfile);
              await loadUserDataSupabase(session.user.id);
            }
          } else {
            setUser(null);
          }
        });
        setAuthLoading(false);
        return () => listener.subscription.unsubscribe();
      }
      const sessionProfile = readLocal<UserProfile | null>('session_user', null);
      if (sessionProfile) {
        setUser(sessionProfile);
        loadUserDataLocal(sessionProfile);
      }
      setAuthLoading(false);
    }
    init();
  }, [loadUserDataLocal, loadUserDataSupabase]);

  const register = async (fullName: string, email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) return { ok: false, error: error.message };
      if (data.user && !data.session) {
        return { ok: true, needsVerification: true };
      }
      if (data.user) {
        const profile: UserProfile = {
          id: data.user.id,
          full_name: fullName.trim(),
          email: cleanEmail,
          avatar_initials: getInitials(fullName),
          currency: 'INR',
          date_format: 'DD/MM/YYYY',
          monthly_income_goal: 0,
          monthly_budget_limit: 12000,
          savings_target: 0,
          onboarding_completed: false,
          dark_mode: false,
          notifications_enabled: true,
          created_at: new Date().toISOString(),
        };
        setUser(profile);
        await loadUserDataSupabase(data.user.id);
      }
      return { ok: true };
    }

    const accounts = readLocal<StoredAccount[]>('accounts', []);
    if (accounts.some((a) => a.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const id = generateId('usr');
    writeLocal('accounts', [...accounts, { id, full_name: fullName.trim(), email: cleanEmail }]);
    const profile: UserProfile = {
      id,
      full_name: fullName.trim(),
      email: cleanEmail,
      avatar_initials: getInitials(fullName),
      currency: 'INR',
      date_format: 'DD/MM/YYYY',
      monthly_income_goal: 5000,
      monthly_budget_limit: 4000,
      daily_spending_limit: 150,
      weekly_spending_limit: 1000,
      savings_target: 1000,
      onboarding_completed: false,
      dark_mode: darkMode,
      notifications_enabled: true,
      created_at: new Date().toISOString(),
    };
    writeLocal('session_user', profile);
    writeLocal(`profile_${id}`, profile);
    setUser(profile);
    loadUserDataLocal(profile);
    return { ok: true };
  };

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) return { ok: false, error: error.message };
      if (data.user) {
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
        if (prof) {
          setUser(prof as UserProfile);
          await loadUserDataSupabase(data.user.id);
        }
      }
      return { ok: true };
    }

    const accounts = readLocal<StoredAccount[]>('accounts', []);
    const found = accounts.find((a) => a.email === cleanEmail);
    if (!found) {
      return { ok: false, error: 'No account found for this email. Please create an account first.' };
    }
    const profile = readLocal<UserProfile | null>(`profile_${found.id}`, null) ?? {
      id: found.id,
      full_name: found.full_name,
      email: found.email,
      avatar_initials: getInitials(found.full_name),
      currency: 'INR',
      date_format: 'DD/MM/YYYY',
      monthly_income_goal: 15000,
      monthly_budget_limit: 12000,
      savings_target: 3000,
      onboarding_completed: true,
      dark_mode: darkMode,
      notifications_enabled: true,
      created_at: new Date().toISOString(),
    };
    writeLocal('session_user', profile);
    setUser(profile);
    loadUserDataLocal(profile);
    return { ok: true };
  };

  const loginWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        ok: false,
        error: 'Google OAuth requires Supabase credentials (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) and Google provider configured in Supabase.',
      };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(STORAGE_PREFIX + 'session_user');
    setUser(null);
    setTransactions([]);
    setCustomCategories([]);
    setBudgets([]);
    setSavingsGoals([]);
    setContributions([]);
    setRecurringTransactions([]);
    setSubscriptions([]);
    setNotifications([]);
    setActiveBubbleId(null);
  };

  const sendPasswordReset = async (email: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    return { ok: true };
  };

  const updatePassword = async (newPassword: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    return { ok: true };
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const next: UserProfile = {
      ...user,
      ...updates,
      avatar_initials: updates.full_name ? getInitials(updates.full_name) : user.avatar_initials,
    };
    setUser(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('profiles').update(updates).eq('id', user.id);
    } else {
      writeLocal('session_user', next);
      writeLocal(`profile_${user.id}`, next);
    }
  };

  const uploadReceipt = async (file: File): Promise<string> => {
    if (!user) throw new Error('Not authenticated');
    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop() || 'png';
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('receipts').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = await supabase.storage.from('receipts').createSignedUrl(path, 60 * 60 * 24 * 30);
      return data?.signedUrl || path;
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read receipt file'));
      reader.readAsDataURL(file);
    });
  };

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) throw new Error('Not authenticated');
    const created: Transaction = {
      ...tx,
      amount: roundCurrency(tx.amount),
      id: generateId('tx'),
      user_id: user.id,
      created_at: new Date().toISOString(),
    };
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('transactions').insert({
        user_id: user.id,
        title: created.title,
        type: created.type,
        amount: created.amount,
        category: created.category,
        transaction_date: created.transaction_date,
        payment_method: created.payment_method,
        description: created.description,
        notes: created.notes,
        receipt_url: created.receipt_url,
      }).select().single();
      if (error) throw error;
      const saved = data as Transaction;
      const next = [saved, ...transactions];
      setTransactions(next);
      evaluateBudgetAlerts(user.id, budgets, next);
      return saved;
    }
    const next = [created, ...transactions];
    setTransactions(next);
    writeLocal(`transactions_${user.id}`, next);
    evaluateBudgetAlerts(user.id, budgets, next);
    return created;
  };

  const updateTransaction = async (id: string, updates: Partial<Transaction>) => {
    if (!user) return;
    const normalized = updates.amount !== undefined ? { ...updates, amount: roundCurrency(updates.amount) } : updates;
    const next = transactions.map((t) => (t.id === id ? { ...t, ...normalized } : t));
    setTransactions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('transactions').update(normalized).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`transactions_${user.id}`, next);
    }
    evaluateBudgetAlerts(user.id, budgets, next);
  };

  const deleteTransaction = async (id: string) => {
    if (!user) return;
    const next = transactions.filter((t) => t.id !== id);
    setTransactions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('transactions').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`transactions_${user.id}`, next);
    }
  };

  const addCustomCategory = async (c: Omit<CustomCategory, 'id' | 'user_id' | 'is_default' | 'created_at'>) => {
    if (!user) return;
    const created: CustomCategory = {
      ...c,
      id: generateId('cat'),
      user_id: user.id,
      is_default: false,
      created_at: new Date().toISOString(),
    };
    const next = [...customCategories, created];
    setCustomCategories(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('categories').insert({ ...c, user_id: user.id, is_default: false });
    } else {
      writeLocal(`categories_${user.id}`, next);
    }
  };

  const updateCustomCategory = async (id: string, updates: Partial<CustomCategory>) => {
    if (!user) return;
    const next = customCategories.map((c) => (c.id === id ? { ...c, ...updates } : c));
    setCustomCategories(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('categories').update(updates).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`categories_${user.id}`, next);
    }
  };

  const deleteCustomCategory = async (id: string) => {
    if (!user) return { ok: false, error: 'Not authenticated' };
    const target = customCategories.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Category not found' };
    const inUse = transactions.some((t) => t.category === target.name);
    if (inUse) {
      return { ok: false, error: 'Cannot delete a category that is used by existing transactions.' };
    }
    const next = customCategories.filter((c) => c.id !== id);
    setCustomCategories(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('categories').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`categories_${user.id}`, next);
    }
    return { ok: true };
  };

  const addBudget = async (b: Omit<Budget, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) throw new Error('Not authenticated');
    const created: Budget = {
      ...b,
      limit_amount: roundCurrency(b.limit_amount),
      id: generateId('bd'),
      user_id: user.id,
      created_at: new Date().toISOString(),
    };
    const next = [...budgets, created];
    setBudgets(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('budgets').insert({ ...b, user_id: user.id });
    } else {
      writeLocal(`budgets_${user.id}`, next);
    }
    return created;
  };

  const updateBudget = async (id: string, updates: Partial<Budget>) => {
    if (!user) return;
    const next = budgets.map((b) => (b.id === id ? { ...b, ...updates } : b));
    setBudgets(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('budgets').update(updates).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`budgets_${user.id}`, next);
    }
  };

  const deleteBudget = async (id: string) => {
    if (!user) return;
    const next = budgets.filter((b) => b.id !== id);
    setBudgets(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('budgets').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`budgets_${user.id}`, next);
    }
  };

  const addSavingsGoal = async (g: Omit<SavingsGoal, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) throw new Error('Not authenticated');
    const created: SavingsGoal = {
      ...g,
      target_amount: roundCurrency(g.target_amount),
      current_amount: roundCurrency(g.current_amount),
      id: generateId('sg'),
      user_id: user.id,
      created_at: new Date().toISOString(),
    };
    const next = [...savingsGoals, created];
    setSavingsGoals(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('savings_goals').insert({ ...g, user_id: user.id });
    } else {
      writeLocal(`goals_${user.id}`, next);
    }
    return created;
  };

  const updateSavingsGoal = async (id: string, updates: Partial<SavingsGoal>) => {
    if (!user) return;
    const next = savingsGoals.map((g) => (g.id === id ? { ...g, ...updates } : g));
    setSavingsGoals(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('savings_goals').update(updates).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`goals_${user.id}`, next);
    }
  };

  const deleteSavingsGoal = async (id: string) => {
    if (!user) return;
    const next = savingsGoals.filter((g) => g.id !== id);
    setSavingsGoals(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('savings_goals').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`goals_${user.id}`, next);
    }
  };

  const addContribution = async (
    goalId: string,
    amount: number,
    type: 'deposit' | 'withdrawal',
    date: string,
    note: string
  ) => {
    if (!user) return;
    const cleanAmt = roundCurrency(amount);
    const contrib: SavingsContribution = {
      id: generateId('sc'),
      goal_id: goalId,
      user_id: user.id,
      amount: cleanAmt,
      contribution_type: type,
      contribution_date: date,
      note,
      created_at: new Date().toISOString(),
    };
    const nextContribs = [contrib, ...contributions];
    setContributions(nextContribs);

    const nextGoals = savingsGoals.map((g) => {
      if (g.id !== goalId) return g;
      const delta = type === 'deposit' ? cleanAmt : -cleanAmt;
      const updatedAmt = Math.max(0, roundCurrency(g.current_amount + delta));
      return {
        ...g,
        current_amount: updatedAmt,
        status: updatedAmt >= g.target_amount ? ('completed' as const) : g.status,
      };
    });
    setSavingsGoals(nextGoals);

    if (isSupabaseConfigured && supabase) {
      await supabase.from('savings_contributions').insert({
        goal_id: goalId,
        user_id: user.id,
        amount: cleanAmt,
        contribution_type: type,
        contribution_date: date,
        note,
      });
      const updated = nextGoals.find((g) => g.id === goalId);
      if (updated) {
        await supabase
          .from('savings_goals')
          .update({ current_amount: updated.current_amount, status: updated.status })
          .eq('id', goalId);
      }
    } else {
      writeLocal(`contributions_${user.id}`, nextContribs);
      writeLocal(`goals_${user.id}`, nextGoals);
    }
  };

  const addRecurring = async (r: Omit<RecurringTransaction, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const created: RecurringTransaction = {
      ...r,
      amount: roundCurrency(r.amount),
      id: generateId('rec'),
      user_id: user.id,
      created_at: new Date().toISOString(),
    };
    const nextRec = [...recurringTransactions, created];
    const { updatedTx, updatedRec } = processDueRecurring(user.id, nextRec, transactions);
    setRecurringTransactions(updatedRec);
    setTransactions(updatedTx);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('recurring_transactions').insert({ ...r, user_id: user.id });
    } else {
      writeLocal(`recurring_${user.id}`, updatedRec);
    }
  };

  const updateRecurring = async (id: string, updates: Partial<RecurringTransaction>) => {
    if (!user) return;
    const next = recurringTransactions.map((r) => (r.id === id ? { ...r, ...updates } : r));
    setRecurringTransactions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('recurring_transactions').update(updates).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`recurring_${user.id}`, next);
    }
  };

  const deleteRecurring = async (id: string) => {
    if (!user) return;
    const next = recurringTransactions.filter((r) => r.id !== id);
    setRecurringTransactions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('recurring_transactions').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`recurring_${user.id}`, next);
    }
  };

  const addSubscription = async (s: Omit<Subscription, 'id' | 'user_id' | 'created_at'>) => {
    if (!user) return;
    const created: Subscription = {
      ...s,
      amount: roundCurrency(s.amount),
      id: generateId('sub'),
      user_id: user.id,
      created_at: new Date().toISOString(),
    };
    const next = [...subscriptions, created];
    setSubscriptions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('subscriptions').insert({ ...s, user_id: user.id });
    } else {
      writeLocal(`subscriptions_${user.id}`, next);
    }
  };

  const updateSubscription = async (id: string, updates: Partial<Subscription>) => {
    if (!user) return;
    const next = subscriptions.map((s) => (s.id === id ? { ...s, ...updates } : s));
    setSubscriptions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('subscriptions').update(updates).eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`subscriptions_${user.id}`, next);
    }
  };

  const deleteSubscription = async (id: string) => {
    if (!user) return;
    const next = subscriptions.filter((s) => s.id !== id);
    setSubscriptions(next);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('subscriptions').delete().eq('id', id).eq('user_id', user.id);
    } else {
      writeLocal(`subscriptions_${user.id}`, next);
    }
  };

  const markNotificationRead = (id: string) => {
    if (!user) return;
    const next = notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n));
    setNotifications(next);
    writeLocal(`notifications_${user.id}`, next);
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    const next = notifications.map((n) => ({ ...n, is_read: true }));
    setNotifications(next);
    writeLocal(`notifications_${user.id}`, next);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isDemoMode: !isSupabaseConfigured,
        selectedMonth,
        setSelectedMonth,
        activeBubbleId,
        setActiveBubbleId,
        transactions,
        customCategories,
        budgets,
        savingsGoals,
        contributions,
        recurringTransactions,
        subscriptions,
        notifications,
        toasts,
        addToast,
        dismissToast,
        darkMode,
        toggleDarkMode,
        register,
        login,
        loginWithGoogle,
        logout,
        sendPasswordReset,
        updatePassword,
        updateProfile,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        uploadReceipt,
        addCustomCategory,
        updateCustomCategory,
        deleteCustomCategory,
        addBudget,
        updateBudget,
        deleteBudget,
        addSavingsGoal,
        updateSavingsGoal,
        deleteSavingsGoal,
        addContribution,
        addRecurring,
        updateRecurring,
        deleteRecurring,
        addSubscription,
        updateSubscription,
        deleteSubscription,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
