import type {
  AnalyticsPeriodPreset,
  Budget,
  SavingsGoal,
  Subscription,
  Transaction,
} from '@/types';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from './constants';
import {
  formatINR,
  getDaysElapsedInMonth,
  getDaysRemainingInPeriod,
  getMonthBounds,
  getPrevMonthKey,
  roundCurrency,
  todayISO,
} from './utils';

export function filterTransactionsByMonth(transactions: Transaction[], monthKey: string): Transaction[] {
  return transactions.filter((t) => (t.transaction_date || '').startsWith(monthKey));
}

export function filterTransactionsByDateRange(
  transactions: Transaction[],
  startDate: string,
  endDate: string
): Transaction[] {
  return transactions.filter(
    (t) => t.transaction_date >= startDate && t.transaction_date <= endDate
  );
}

export function getPeriodDateRange(
  preset: AnalyticsPeriodPreset,
  customStart?: string,
  customEnd?: string
): { start: string; end: string; label: string } {
  const now = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  if (preset === 'custom' && customStart && customEnd) {
    return { start: customStart, end: customEnd, label: `${customStart} to ${customEnd}` };
  }
  if (preset === 'current_week') {
    const day = now.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return { start: fmt(mon), end: fmt(sun), label: 'Current week' };
  }
  if (preset === 'previous_week') {
    const day = now.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon - 7);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    return { start: fmt(mon), end: fmt(sun), label: 'Previous week' };
  }
  if (preset === 'previous_month') {
    const prevKey = getPrevMonthKey(todayISO().slice(0, 7));
    const b = getMonthBounds(prevKey);
    return { start: b.start, end: b.end, label: 'Previous month' };
  }
  if (preset === 'last_3_months') {
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    return { start: fmt(start), end: todayISO(), label: 'Last 3 months' };
  }
  if (preset === 'last_6_months') {
    const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    return { start: fmt(start), end: todayISO(), label: 'Last 6 months' };
  }
  if (preset === 'current_year') {
    return { start: `${now.getFullYear()}-01-01`, end: `${now.getFullYear()}-12-31`, label: 'Current year' };
  }
  const b = getMonthBounds(todayISO().slice(0, 7));
  return { start: b.start, end: b.end, label: 'Current month' };
}

export interface FinancialTotals {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
}

export function calculateTotals(transactions: Transaction[]): FinancialTotals {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    const amt = Number(t.amount) || 0;
    if (t.type === 'income') income += amt;
    else expenses += amt;
  }
  income = roundCurrency(income);
  expenses = roundCurrency(expenses);
  return {
    totalIncome: income,
    totalExpenses: expenses,
    netBalance: roundCurrency(income - expenses),
  };
}

export function calculateCategorySpending(transactions: Transaction[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const cat of EXPENSE_CATEGORIES) {
    result[cat] = 0;
  }
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    result[t.category] = roundCurrency((result[t.category] || 0) + (Number(t.amount) || 0));
  }
  return result;
}

export interface BudgetMetrics {
  spent: number;
  effectiveLimit: number;
  rolloverBonus: number;
  remaining: number;
  usagePct: number;
  projectedSpend: number;
  dailySafeToSpend: number;
  daysRemaining: number;
  alertLevel: 'ok' | 'info' | 'warning' | 'high' | 'critical';
  eligibleTransactions: Transaction[];
}

export function calculateBudgetMetrics(budget: Budget, allTransactions: Transaction[]): BudgetMetrics {
  const eligible = allTransactions.filter((t) => {
    if (t.type !== 'expense') return false;
    if (t.transaction_date < budget.start_date || t.transaction_date > budget.end_date) return false;
    if (budget.category !== 'All' && t.category !== budget.category) return false;
    return true;
  });

  // Optional rollover from previous month if enabled
  let rolloverBonus = 0;
  if (budget.rollover_enabled && budget.period === 'monthly') {
    const prevKey = getPrevMonthKey(budget.start_date.slice(0, 7));
    const { start: pStart, end: pEnd } = getMonthBounds(prevKey);
    const prevSpent = allTransactions
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.transaction_date >= pStart &&
          t.transaction_date <= pEnd &&
          (budget.category === 'All' || t.category === budget.category)
      )
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);
    if (prevSpent > 0 && prevSpent < budget.limit_amount) {
      rolloverBonus = roundCurrency(budget.limit_amount - prevSpent);
    }
  }

  const effectiveLimit = roundCurrency((Number(budget.limit_amount) || 0) + rolloverBonus);
  const spent = roundCurrency(eligible.reduce((sum, t) => sum + (Number(t.amount) || 0), 0));
  const remaining = roundCurrency(effectiveLimit - spent);
  const usagePct = effectiveLimit > 0 ? roundCurrency((spent / effectiveLimit) * 100) : 0;
  const daysRemaining = getDaysRemainingInPeriod(budget.end_date);
  const dailySafeToSpend = roundCurrency(Math.max(0, remaining) / daysRemaining);

  // Linear projection estimate
  const monthKey = budget.start_date.slice(0, 7);
  const { daysInMonth } = getMonthBounds(monthKey);
  const elapsed = getDaysElapsedInMonth(monthKey);
  const projectedSpend = elapsed > 0 ? roundCurrency((spent / elapsed) * daysInMonth) : spent;

  // Thresholds: 50%, 75%, 90%, 100%
  let alertLevel: BudgetMetrics['alertLevel'] = 'ok';
  if (usagePct >= 100) alertLevel = 'critical';
  else if (usagePct >= 90) alertLevel = 'high';
  else if (usagePct >= 75) alertLevel = 'warning';
  else if (usagePct >= 50) alertLevel = 'info';

  return {
    spent,
    effectiveLimit,
    rolloverBonus,
    remaining,
    usagePct,
    projectedSpend,
    dailySafeToSpend,
    daysRemaining,
    alertLevel,
    eligibleTransactions: eligible,
  };
}

export function calculateMonthBudgetSummary(
  monthKey: string,
  monthTransactions: Transaction[],
  defaultBudgetLimit: number
) {
  const { totalExpenses } = calculateTotals(monthTransactions);
  const { end } = getMonthBounds(monthKey);
  const remaining = roundCurrency(defaultBudgetLimit - totalExpenses);
  const usagePct = defaultBudgetLimit > 0 ? roundCurrency((totalExpenses / defaultBudgetLimit) * 100) : 0;
  const daysRemaining = getDaysRemainingInPeriod(end);
  const dailySafeToSpend = roundCurrency(Math.max(0, remaining) / daysRemaining);
  return {
    limit: defaultBudgetLimit,
    spent: totalExpenses,
    remaining,
    usagePct,
    daysRemaining,
    dailySafeToSpend,
  };
}

export function buildWeeklyTrend(transactions: Transaction[]) {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const totals = [0, 0, 0, 0, 0, 0, 0];
  for (const t of transactions) {
    if (t.type !== 'expense' || !t.transaction_date) continue;
    const d = new Date(t.transaction_date + 'T00:00:00');
    const jsDay = d.getDay();
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    totals[idx] = roundCurrency(totals[idx] + Number(t.amount || 0));
  }
  return labels.map((day, idx) => ({ day, amount: totals[idx] }));
}

export function buildMonthlyTrend(allTransactions: Transaction[], monthKeys: string[]) {
  const ordered = [...monthKeys].reverse();
  return ordered.map((mk) => {
    const txs = filterTransactionsByMonth(allTransactions, mk);
    const { totalIncome, totalExpenses } = calculateTotals(txs);
    const [y, m] = mk.split('-').map(Number);
    const label = new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short' });
    return {
      month: label,
      key: mk,
      income: totalIncome,
      expenses: totalExpenses,
      savings: roundCurrency(totalIncome - totalExpenses),
    };
  });
}

export function buildDailySpendingSeries(transactions: Transaction[], monthKey: string) {
  const { daysInMonth } = getMonthBounds(monthKey);
  const map = new Map<number, number>();
  for (const t of transactions) {
    if (t.type !== 'expense' || !t.transaction_date.startsWith(monthKey)) continue;
    const day = Number(t.transaction_date.slice(8, 10));
    map.set(day, roundCurrency((map.get(day) || 0) + Number(t.amount || 0)));
  }
  const series: { day: string; amount: number }[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    series.push({ day: String(d), amount: map.get(d) || 0 });
  }
  return series;
}

export function buildPaymentMethodBreakdown(transactions: Transaction[]) {
  const map: Record<string, number> = {};
  for (const m of PAYMENT_METHODS) map[m] = 0;
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    map[t.payment_method] = roundCurrency((map[t.payment_method] || 0) + Number(t.amount || 0));
  }
  return Object.entries(map)
    .filter(([, amt]) => amt > 0)
    .map(([method, amount]) => ({ method, amount }));
}

export function getHighestSpendingCategory(
  transactions: Transaction[]
): { category: string; amount: number } | null {
  const breakdown = calculateCategorySpending(transactions);
  let topCat: string | null = null;
  let topAmt = 0;
  for (const [cat, amt] of Object.entries(breakdown)) {
    if (amt > topAmt) {
      topAmt = amt;
      topCat = cat;
    }
  }
  return topCat ? { category: topCat, amount: topAmt } : null;
}

export function calculateMonthComparison(allTransactions: Transaction[], monthKey: string) {
  const prevKey = getPrevMonthKey(monthKey);
  const current = calculateTotals(filterTransactionsByMonth(allTransactions, monthKey));
  const previous = calculateTotals(filterTransactionsByMonth(allTransactions, prevKey));
  const expenseDelta = roundCurrency(current.totalExpenses - previous.totalExpenses);
  const expenseDeltaPct =
    previous.totalExpenses > 0
      ? roundCurrency((expenseDelta / previous.totalExpenses) * 100)
      : current.totalExpenses > 0
        ? 100
        : 0;
  return { current, previous, expenseDelta, expenseDeltaPct, prevKey };
}

export function calculatePocketMoneyMetrics(monthTransactions: Transaction[], monthKey: string) {
  const allowanceCats = new Set(['Pocket money', 'Family allowance', 'Scholarship', 'Part-time job', 'Freelancing', 'Gift', 'Allowance']);
  const allowanceIncome = monthTransactions
    .filter((t) => t.type === 'income' && (allowanceCats.has(t.category) || t.type === 'income'))
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const totalSpent = monthTransactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const elapsed = getDaysElapsedInMonth(monthKey);
  return {
    received: roundCurrency(allowanceIncome),
    spent: roundCurrency(totalSpent),
    remaining: roundCurrency(allowanceIncome - totalSpent),
    dailyAvg: roundCurrency(totalSpent / elapsed),
  };
}

export interface FinancialHealthBreakdown {
  score: number;
  label: 'Excellent' | 'Good' | 'Fair' | 'Needs attention';
  factors: { name: string; score: number; max: number; detail: string }[];
}

export function calculateFinancialHealthScore(
  monthTx: Transaction[],
  budgetLimit: number,
  goals: SavingsGoal[]
): FinancialHealthBreakdown {
  const { totalIncome, totalExpenses } = calculateTotals(monthTx);
  const hasData = monthTx.length > 0;
  if (!hasData) {
    return {
      score: 0,
      label: 'Needs attention',
      factors: [{ name: 'Data needed', score: 0, max: 100, detail: 'Add transactions to calculate your financial health score.' }],
    };
  }

  // 1. Budget discipline (35 pts)
  const budgetRatio = budgetLimit > 0 ? totalExpenses / budgetLimit : 1;
  const budgetScore = budgetRatio <= 0.7 ? 35 : budgetRatio <= 0.9 ? 28 : budgetRatio <= 1 ? 20 : 8;

  // 2. Savings rate (30 pts)
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;
  const savingsScore = savingsRate >= 25 ? 30 : savingsRate >= 15 ? 24 : savingsRate >= 5 ? 16 : 6;

  // 3. Emergency / Goal progress (20 pts)
  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.current_amount, 0);
  const goalPct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
  const goalScore = goals.length === 0 ? 10 : Math.min(20, Math.round((goalPct / 100) * 20));

  // 4. Tracking consistency (15 pts)
  const consistencyScore = Math.min(15, monthTx.length * 3);

  const score = Math.min(100, budgetScore + savingsScore + goalScore + consistencyScore);
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs attention';

  return {
    score,
    label,
    factors: [
      {
        name: 'Budget Utilisation',
        score: budgetScore,
        max: 35,
        detail: `${Math.round(budgetRatio * 100)}% of monthly limit used`,
      },
      {
        name: 'Monthly Savings Rate',
        score: savingsScore,
        max: 30,
        detail: totalIncome > 0 ? `${roundCurrency(savingsRate)}% of income retained` : 'No income recorded yet',
      },
      {
        name: 'Savings Goals Progress',
        score: goalScore,
        max: 20,
        detail: goals.length > 0 ? `${Math.round(goalPct)}% overall goal progress` : 'Create a goal to track progress',
      },
      {
        name: 'Tracking Consistency',
        score: consistencyScore,
        max: 15,
        detail: `${monthTx.length} transaction(s) logged this month`,
      },
    ],
  };
}

export function generateFinancialInsights(
  allTransactions: Transaction[],
  monthKey: string,
  budgetLimit: number,
  subscriptions: Subscription[]
): string[] {
  const monthTx = filterTransactionsByMonth(allTransactions, monthKey);
  if (monthTx.length === 0) {
    return ['Add income and expense transactions in this month to unlock data-backed insights.'];
  }

  const insights: string[] = [];
  const { totalIncome, totalExpenses } = calculateTotals(monthTx);
  const topCat = getHighestSpendingCategory(monthTx);
  if (topCat) {
    insights.push(`Your highest spending category this month is ${topCat.category} (${formatINR(topCat.amount)}).`);
  }

  if (budgetLimit > 0) {
    const pct = Math.round((totalExpenses / budgetLimit) * 100);
    if (totalExpenses <= budgetLimit) {
      insights.push(`You are within your monthly budget (${pct}% of ${formatINR(budgetLimit)} used).`);
    } else {
      insights.push(`You exceeded your monthly budget by ${formatINR(totalExpenses - budgetLimit)}.`);
    }
  }

  const comp = calculateMonthComparison(allTransactions, monthKey);
  if (comp.previous.totalExpenses > 0) {
    if (comp.expenseDelta > 0) {
      insights.push(`Your spending increased by ${comp.expenseDeltaPct}% compared with last month.`);
    } else if (comp.expenseDelta < 0) {
      insights.push(`Great job — your spending decreased by ${Math.abs(comp.expenseDeltaPct)}% compared with last month.`);
    }
  }

  if (totalIncome > 0) {
    const rate = Math.round(((totalIncome - totalExpenses) / totalIncome) * 100);
    insights.push(`You retained ${Math.max(0, rate)}% of your monthly income so far.`);
  }

  const activeSubs = subscriptions.filter((s) => s.status === 'active');
  if (activeSubs.length > 0 && totalExpenses > 0) {
    const monthlySubCost = activeSubs.reduce((sum, s) => {
      if (s.billing_frequency === 'weekly') return sum + s.amount * 4.33;
      if (s.billing_frequency === 'yearly') return sum + s.amount / 12;
      return sum + s.amount;
    }, 0);
    const subShare = Math.round((monthlySubCost / totalExpenses) * 100);
    insights.push(`Active subscriptions represent ~${formatINR(monthlySubCost)}/mo (${subShare}% of this month's expenses).`);
  }

  return insights;
}
