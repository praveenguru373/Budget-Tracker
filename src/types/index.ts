export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Education'
  | 'Shopping'
  | 'Entertainment'
  | 'Accommodation'
  | 'Healthcare'
  | 'Personal care'
  | 'Bills'
  | 'Other';

export type IncomeCategory =
  | 'Pocket money'
  | 'Family allowance'
  | 'Part-time job'
  | 'Scholarship'
  | 'Freelancing'
  | 'Gift'
  | 'Other';

export type Category = ExpenseCategory | IncomeCategory | string;

export type PaymentMethod = 'UPI' | 'Cash' | 'Card' | 'Bank Transfer';

export type BudgetPeriod = 'weekly' | 'monthly' | 'custom';

export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type SubscriptionFrequency = 'weekly' | 'monthly' | 'yearly';

export type AlertSeverity = 'info' | 'warning' | 'high' | 'critical';

export type DateFormatPreference = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_initials: string;
  avatar_url?: string;
  currency: CurrencyCode;
  date_format: DateFormatPreference;
  monthly_income_goal: number;
  monthly_budget_limit: number;
  daily_spending_limit?: number;
  weekly_spending_limit?: number;
  savings_target: number;
  university?: string;
  onboarding_completed: boolean;
  dark_mode: boolean;
  notifications_enabled: boolean;
  created_at: string;
}

export interface CustomCategory {
  id: string;
  user_id: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  colour: string;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  title: string;
  type: TransactionType;
  amount: number;
  category: Category;
  transaction_date: string; // YYYY-MM-DD
  payment_method: PaymentMethod;
  description: string;
  notes?: string;
  receipt_url?: string;
  recurring_id?: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  name: string;
  category: Category | 'All';
  limit_amount: number;
  period: BudgetPeriod;
  start_date: string;
  end_date: string;
  alert_threshold_pct: number;
  rollover_enabled?: boolean;
  created_at: string;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  title: string;
  category: string;
  target_amount: number;
  current_amount: number;
  target_date: string;
  icon: string;
  color: string;
  notes: string;
  status: 'active' | 'completed';
  created_at: string;
}

export interface SavingsContribution {
  id: string;
  goal_id: string;
  user_id: string;
  amount: number;
  contribution_type: 'deposit' | 'withdrawal';
  contribution_date: string; // YYYY-MM-DD
  note: string;
  created_at: string;
}

export interface RecurringTransaction {
  id: string;
  user_id: string;
  title: string;
  category: Category;
  type: TransactionType;
  amount: number;
  frequency: RecurringFrequency;
  start_date: string;
  end_date?: string;
  next_occurrence: string;
  payment_method: PaymentMethod;
  description: string;
  status: 'active' | 'paused' | 'cancelled';
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  billing_frequency: SubscriptionFrequency;
  next_billing_date: string;
  category: Category;
  payment_method: PaymentMethod;
  status: 'active' | 'inactive' | 'cancelled';
  notes: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  is_read: boolean;
  related_budget_id?: string;
  created_at: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export type AnalyticsPeriodPreset =
  | 'current_week'
  | 'previous_week'
  | 'current_month'
  | 'previous_month'
  | 'last_3_months'
  | 'last_6_months'
  | 'current_year'
  | 'custom';
