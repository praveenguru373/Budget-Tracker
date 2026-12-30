import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Download, Printer, ShieldCheck, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Badge, Button, Input, Select } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '@/lib/constants';
import {
  buildDailySpendingSeries,
  buildMonthlyTrend,
  buildPaymentMethodBreakdown,
  buildWeeklyTrend,
  calculateBudgetMetrics,
  calculateCategorySpending,
  calculateFinancialHealthScore,
  calculateMonthComparison,
  calculateTotals,
  filterTransactionsByDateRange,
  filterTransactionsByMonth,
  generateFinancialInsights,
  getPeriodDateRange,
} from '@/lib/calculations';
import { exportToCSV, formatDateDisplay, formatINR, formatMonthLabel, getRecentMonthKeys, todayISO } from '@/lib/utils';
import type { AnalyticsPeriodPreset } from '@/types';

export function AnalyticsPage() {
  const { transactions, budgets, savingsGoals, subscriptions, selectedMonth, user } = useApp();
  const [preset, setPreset] = useState<AnalyticsPeriodPreset>('current_month');
  const [customStart, setCustomStart] = useState(`${selectedMonth}-01`);
  const [customEnd, setCustomEnd] = useState(todayISO());

  const range = useMemo(
    () => getPeriodDateRange(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const periodTx = useMemo(
    () => filterTransactionsByDateRange(transactions, range.start, range.end),
    [transactions, range]
  );

  const { totalIncome, totalExpenses, netBalance } = calculateTotals(periodTx);
  const monthly6 = buildMonthlyTrend(transactions, getRecentMonthKeys(6));
  const dailySeries = buildDailySpendingSeries(periodTx, selectedMonth);
  const weeklySeries = buildWeeklyTrend(periodTx);
  const catMap = calculateCategorySpending(periodTx);
  const donutData = EXPENSE_CATEGORIES.filter((c) => (catMap[c] || 0) > 0).map((c) => ({
    name: c,
    value: catMap[c],
    color: getCategoryMeta(c).color,
  }));
  const paymentSeries = buildPaymentMethodBreakdown(periodTx);
  const budgetPerf = budgets.map((b) => {
    const m = calculateBudgetMetrics(b, transactions);
    return { name: b.name.slice(0, 12), limit: m.effectiveLimit, actual: m.spent };
  });
  const goalSeries = savingsGoals.map((g) => ({
    name: g.title.slice(0, 14),
    saved: g.current_amount,
    remaining: Math.max(0, g.target_amount - g.current_amount),
  }));

  const comp = calculateMonthComparison(transactions, selectedMonth);
  const momSeries = [
    { metric: 'Income', previous: comp.previous.totalIncome, current: comp.current.totalIncome },
    { metric: 'Expenses', previous: comp.previous.totalExpenses, current: comp.current.totalExpenses },
    { metric: 'Savings', previous: Math.max(0, comp.previous.netBalance), current: Math.max(0, comp.current.netBalance) },
  ];

  const budgetLimit = user?.monthly_budget_limit ?? 12000;
  const health = calculateFinancialHealthScore(filterTransactionsByMonth(transactions, selectedMonth), budgetLimit, savingsGoals);
  const insights = generateFinancialInsights(transactions, selectedMonth, budgetLimit, subscriptions);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Analytics &amp; Financial Health</h1>
          <p className="text-sm text-[#737373]">Showing real data for: <strong>{range.label}</strong></p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={preset} onChange={(e) => setPreset(e.target.value as AnalyticsPeriodPreset)} className="w-44">
            <option value="current_week">Current week</option>
            <option value="previous_week">Previous week</option>
            <option value="current_month">Current month</option>
            <option value="previous_month">Previous month</option>
            <option value="last_3_months">Last 3 months</option>
            <option value="last_6_months">Last 6 months</option>
            <option value="current_year">Current year</option>
            <option value="custom">Custom date range</option>
          </Select>
          {preset === 'custom' && (
            <>
              <Input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="w-36" />
              <Input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="w-36" />
            </>
          )}
        </div>
      </div>

      {/* Period Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BubbleCard id="an-inc"><p className="text-xs text-[#737373]">Period Income</p><p className="text-2xl font-bold text-[#16A34A] mt-1"><AnimatedCounter value={totalIncome} /></p></BubbleCard>
        <BubbleCard id="an-exp"><p className="text-xs text-[#737373]">Period Expenses</p><p className="text-2xl font-bold text-[#DC2626] mt-1"><AnimatedCounter value={totalExpenses} /></p></BubbleCard>
        <BubbleCard id="an-net"><p className="text-xs text-[#737373]">Net Balance</p><p className="text-2xl font-bold mt-1"><AnimatedCounter value={netBalance} /></p></BubbleCard>
      </div>

      {/* Financial Health Score + Data-Backed Insights */}
      <div className="flex flex-col gap-4">
        <BubbleCard id="an-health" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#16A34A]" />
              <h2 className="text-base font-bold">Student Financial Health Score</h2>
            </div>
            <Badge variant={health.score >= 80 ? 'success' : health.score >= 60 ? 'info' : 'warning'}>
              {health.score} / 100 · {health.label}
            </Badge>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#F7F7F7] dark:bg-[#262626] overflow-hidden">
            <div className="h-full rounded-full bg-[#111111] dark:bg-white transition-all duration-500" style={{ width: `${health.score}%` }} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {health.factors.map((f) => (
              <div key={f.name} className="rounded-xl bg-[#F7F7F7] dark:bg-[#171717] p-3 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>{f.name}</span>
                  <span>{f.score}/{f.max}</span>
                </div>
                <p className="text-[#737373] mt-1">{f.detail}</p>
              </div>
            ))}
          </div>
        </BubbleCard>

        <BubbleCard id="an-insights" className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#2563EB]" />
            <h2 className="text-base font-bold">Advanced Financial Insights</h2>
          </div>
          <ul className="flex flex-col gap-2 text-xs">
            {insights.map((line, i) => (
              <li key={i} className="rounded-xl bg-[#F7F7F7] dark:bg-[#171717] px-3.5 py-2.5 leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
        </BubbleCard>
      </div>

      {/* 10 Charts Stack (Mobile App Format) */}
      <div className="flex flex-col gap-4">
        {/* 1. Income vs Expenses */}
        <BubbleCard id="c1">
          <h3 className="text-sm font-bold mb-3">1. Income vs Expenses (6 Months)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly6}>
                <defs>
                  <linearGradient id="anIncGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#16A34A" stopOpacity={0.65} />
                  </linearGradient>
                  <linearGradient id="anExpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111111" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#404040" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: 'rgba(17,17,17,0.04)' }} formatter={(v: number) => formatINR(v)} contentStyle={{ borderRadius: '12px', border: '1px solid #EAEAEA', fontSize: '12px' }} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="url(#anIncGrad)" radius={[6, 6, 0, 0]} animationDuration={900} />
                <Bar dataKey="expenses" name="Expenses" fill="url(#anExpGrad)" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 2. Monthly Spending Trend */}
        <BubbleCard id="c2">
          <h3 className="text-sm font-bold mb-3">2. Monthly Spending Trend</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthly6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 3. Category-wise Expenses Donut */}
        <BubbleCard id="c3">
          <h3 className="text-sm font-bold mb-3">3. Category-Wise Expenses</h3>
          <div className="h-56 w-full">
            {donutData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#737373]">No expenses in selected period.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {donutData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </BubbleCard>

        {/* 4. Daily Spending */}
        <BubbleCard id="c4">
          <h3 className="text-sm font-bold mb-3">4. Daily Spending</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Line type="monotone" dataKey="amount" name="Spent" stroke="#111111" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 5. Weekly Spending */}
        <BubbleCard id="c5">
          <h3 className="text-sm font-bold mb-3">5. Weekly Spending by Weekday</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries}>
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="amount" name="Spent" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 6. Savings Trend */}
        <BubbleCard id="c6">
          <h3 className="text-sm font-bold mb-3">6. Monthly Net Savings Trend</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly6}>
                <defs>
                  <linearGradient id="savAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} contentStyle={{ borderRadius: '12px', border: '1px solid #EAEAEA', fontSize: '12px' }} />
                <Area type="monotone" dataKey="savings" name="Net Savings" stroke="#16A34A" strokeWidth={2.5} fill="url(#savAreaGrad)" animationDuration={1000} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 7. Budget Performance */}
        <BubbleCard id="c7">
          <h3 className="text-sm font-bold mb-3">7. Budget Performance (Limit vs Actual)</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetPerf}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Legend />
                <Bar dataKey="limit" name="Limit" fill="#D4D4D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual" fill="#111111" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 8. Payment Method Breakdown */}
        <BubbleCard id="c8">
          <h3 className="text-sm font-bold mb-3">8. Payment Method Breakdown</h3>
          <div className="h-56 w-full">
            {paymentSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#737373]">No expense payment methods recorded.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentSeries} layout="vertical">
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="method" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="amount" name="Spent" fill="#111111" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </BubbleCard>

        {/* 9. Month-over-Month Comparison */}
        <BubbleCard id="c9">
          <h3 className="text-sm font-bold mb-3">9. Month-over-Month Comparison</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={momSeries}>
                <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Legend />
                <Bar dataKey="previous" name="Previous Month" fill="#A3A3A3" radius={[4, 4, 0, 0]} />
                <Bar dataKey="current" name="Current Month" fill="#111111" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        {/* 10. Financial Goals */}
        <BubbleCard id="c10">
          <h3 className="text-sm font-bold mb-3">10. Financial Goals Progress</h3>
          <div className="h-56 w-full">
            {goalSeries.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#737373]">No savings goals created yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={goalSeries}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Legend />
                  <Bar dataKey="saved" name="Saved" stackId="a" fill="#16A34A" />
                  <Bar dataKey="remaining" name="Remaining" stackId="a" fill="#EAEAEA" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </BubbleCard>
      </div>
    </div>
  );
}

/* Financial Reports + CSV & PDF Export */
export function ReportsPage() {
  const { transactions, budgets, savingsGoals, selectedMonth, user, addToast } = useApp();
  const [reportType, setReportType] = useState<'monthly' | 'yearly' | 'income' | 'expense' | 'category' | 'budget' | 'savings'>('monthly');

  const dateFmt = user?.date_format || 'DD/MM/YYYY';
  const yearPrefix = selectedMonth.slice(0, 4);

  const reportTx = useMemo(() => {
    if (reportType === 'yearly') return transactions.filter((t) => t.transaction_date.startsWith(yearPrefix));
    const monthTx = filterTransactionsByMonth(transactions, selectedMonth);
    if (reportType === 'income') return monthTx.filter((t) => t.type === 'income');
    if (reportType === 'expense') return monthTx.filter((t) => t.type === 'expense');
    return monthTx;
  }, [transactions, selectedMonth, reportType, yearPrefix]);

  const { totalIncome, totalExpenses, netBalance } = calculateTotals(reportTx);
  const catMap = calculateCategorySpending(reportTx);
  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current_amount, 0);

  const handleExportCSV = () => {
    exportToCSV(
      `clarity-${reportType}-report-${selectedMonth}.csv`,
      ['Date', 'Title', 'Type', 'Category', 'Payment Method', 'Amount (INR)', 'Notes'],
      reportTx.map((t) => [
        formatDateDisplay(t.transaction_date, dateFmt),
        t.title,
        t.type,
        t.category,
        t.payment_method,
        t.amount,
        t.notes || t.description || '',
      ])
    );
    addToast('CSV report downloaded.');
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Financial Reports</h1>
          <p className="text-sm text-[#737373]">
            CLARITY 2.0 · {user?.full_name} · {reportType === 'yearly' ? yearPrefix : formatMonthLabel(selectedMonth)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <Select value={reportType} onChange={(e) => setReportType(e.target.value as typeof reportType)} className="w-44">
            <option value="monthly">Monthly report</option>
            <option value="yearly">Yearly report</option>
            <option value="income">Income report</option>
            <option value="expense">Expense report</option>
            <option value="category">Category report</option>
            <option value="budget">Budget performance</option>
            <option value="savings">Savings report</option>
          </Select>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download size={15} /> Export CSV
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer size={15} /> Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <BubbleCard id="rep-inc"><p className="text-xs text-[#737373]">Total Income</p><p className="text-xl font-bold text-[#16A34A] tabular-nums">{formatINR(totalIncome)}</p></BubbleCard>
        <BubbleCard id="rep-exp"><p className="text-xs text-[#737373]">Total Expenses</p><p className="text-xl font-bold text-[#DC2626] tabular-nums">{formatINR(totalExpenses)}</p></BubbleCard>
        <BubbleCard id="rep-net"><p className="text-xs text-[#737373]">Net Balance</p><p className="text-xl font-bold tabular-nums">{formatINR(netBalance)}</p></BubbleCard>
        <BubbleCard id="rep-sav"><p className="text-xs text-[#737373]">Total Savings</p><p className="text-xl font-bold text-[#2563EB] tabular-nums">{formatINR(totalSaved)}</p></BubbleCard>
      </div>

      {reportType === 'budget' ? (
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
          <h2 className="text-base font-bold mb-4">Budget Performance Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-left text-xs text-[#737373]">
                  <th className="py-2">Budget</th>
                  <th className="py-2 text-right">Limit</th>
                  <th className="py-2 text-right">Spent</th>
                  <th className="py-2 text-right">Usage</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((b) => {
                  const m = calculateBudgetMetrics(b, transactions);
                  return (
                    <tr key={b.id} className="border-b border-[#EAEAEA]/60">
                      <td className="py-2.5 font-medium">{b.name}</td>
                      <td className="py-2.5 text-right tabular-nums">{formatINR(m.effectiveLimit)}</td>
                      <td className="py-2.5 text-right tabular-nums">{formatINR(m.spent)}</td>
                      <td className="py-2.5 text-right tabular-nums">{m.usagePct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : reportType === 'savings' ? (
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
          <h2 className="text-base font-bold mb-4">Savings Goals Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-left text-xs text-[#737373]">
                  <th className="py-2">Goal</th>
                  <th className="py-2 text-right">Saved</th>
                  <th className="py-2 text-right">Target</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {savingsGoals.map((g) => (
                  <tr key={g.id} className="border-b border-[#EAEAEA]/60">
                    <td className="py-2.5 font-medium">{g.title}</td>
                    <td className="py-2.5 text-right tabular-nums">{formatINR(g.current_amount)}</td>
                    <td className="py-2.5 text-right tabular-nums">{formatINR(g.target_amount)}</td>
                    <td className="py-2.5 text-right capitalize">{g.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
          <h2 className="text-base font-bold mb-4">Category Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-left text-xs text-[#737373]">
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Amount spent</th>
                  <th className="py-2 text-right">Share</th>
                </tr>
              </thead>
              <tbody>
                {EXPENSE_CATEGORIES.map((cat) => {
                  const amt = catMap[cat] || 0;
                  const share = totalExpenses > 0 ? ((amt / totalExpenses) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={cat} className="border-b border-[#EAEAEA]/60">
                      <td className="py-2.5 font-medium">{cat}</td>
                      <td className="py-2.5 text-right font-semibold tabular-nums">{formatINR(amt)}</td>
                      <td className="py-2.5 text-right text-[#737373] tabular-nums">{share}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
