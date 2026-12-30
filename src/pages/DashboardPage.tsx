import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Badge, Button, EmptyState } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '@/lib/constants';
import {
  buildMonthlyTrend,
  buildWeeklyTrend,
  calculateBudgetMetrics,
  calculateCategorySpending,
  calculateMonthComparison,
  calculateTotals,
  filterTransactionsByMonth,
  generateFinancialInsights,
} from '@/lib/calculations';
import { formatDateDisplay, formatINR, getRecentMonthKeys, getTimeGreeting } from '@/lib/utils';

export function DashboardPage() {
  const { transactions, selectedMonth, user, budgets, savingsGoals, subscriptions } = useApp();
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [trendMonths, setTrendMonths] = useState<3 | 6>(6);

  const monthTx = filterTransactionsByMonth(transactions, selectedMonth);
  const { totalIncome, totalExpenses, netBalance } = calculateTotals(monthTx);
  const totalSavings = savingsGoals.reduce((sum, g) => sum + g.current_amount, 0);
  const comp = calculateMonthComparison(transactions, selectedMonth);

  const overallBudget = budgets.find((b) => b.category === 'All');
  const budgetLimit = overallBudget?.limit_amount ?? user?.monthly_budget_limit ?? 12000;

  const weeklyData = buildWeeklyTrend(monthTx);
  const weeklyTotal = weeklyData.reduce((s, d) => s + d.amount, 0);
  const highestDay = weeklyData.reduce((max, d) => (d.amount > max.amount ? d : max), weeklyData[0]);

  const monthlyTrendData = buildMonthlyTrend(transactions, getRecentMonthKeys(trendMonths));
  const categoryTotals = calculateCategorySpending(monthTx);
  const donutData = EXPENSE_CATEGORIES.filter((c) => (categoryTotals[c] || 0) > 0).map((c) => ({
    name: c,
    value: categoryTotals[c],
    color: getCategoryMeta(c).color,
    pct: totalExpenses > 0 ? Math.round((categoryTotals[c] / totalExpenses) * 100) : 0,
  }));

  const recentTx = [...monthTx]
    .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date))
    .slice(0, 5);

  const insights = generateFinancialInsights(transactions, selectedMonth, budgetLimit, subscriptions);
  const currency = user?.currency || 'INR';
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] dark:text-white">
            {getTimeGreeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-sm text-[#737373] mt-0.5">Here&apos;s your financial overview.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/pocket-money">
            <Button variant="outline" size="sm">Pocket Money</Button>
          </Link>
          <Link to="/transactions/new">
            <Button size="sm">
              <Plus size={16} /> Quick Add
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Primary Financial Metric Cards (2x2 Mobile App Grid) */}
      <section className="grid grid-cols-2 gap-3">
        <BubbleCard id="kpi-balance" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Total Balance</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7F7F7] text-[#111111] dark:bg-[#262626] dark:text-white">
              <Wallet size={16} />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight">
            <AnimatedCounter value={netBalance} currency={currency} />
          </p>
          <p className="text-xs text-[#737373]">Income minus expenses</p>
        </BubbleCard>

        <BubbleCard id="kpi-income" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Monthly Income</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-[#16A34A]">
              <TrendingUp size={16} />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight text-[#16A34A]">
            <AnimatedCounter value={totalIncome} currency={currency} />
          </p>
          <p className="text-xs text-[#737373]">
            {comp.previous.totalIncome > 0
              ? `Prev month: ${formatINR(comp.previous.totalIncome)}`
              : 'Received this month'}
          </p>
        </BubbleCard>

        <BubbleCard id="kpi-expenses" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Monthly Expenses</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
              <TrendingDown size={16} />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight text-[#DC2626]">
            <AnimatedCounter value={totalExpenses} currency={currency} />
          </p>
          <p className="text-xs text-[#737373]">
            {comp.previous.totalExpenses > 0
              ? `${comp.expenseDelta >= 0 ? '+' : ''}${comp.expenseDeltaPct}% vs last month`
              : 'Spent this month'}
          </p>
        </BubbleCard>

        <BubbleCard id="kpi-savings" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Total Savings</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <PiggyBank size={16} />
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight">
            <AnimatedCounter value={totalSavings} currency={currency} />
          </p>
          <p className="text-xs text-[#737373]">Across {savingsGoals.length} active goal(s)</p>
        </BubbleCard>
      </section>

      {/* Charts Row 1: Weekly Spending & Monthly Income vs Expenses */}
      <section className="flex flex-col gap-4">
        <BubbleCard id="chart-weekly" className="flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold">Weekly Spending</h2>
              <p className="text-xs text-[#737373]">
                Total {formatINR(weeklyTotal)} · Peak: {highestDay?.amount > 0 ? `${highestDay.day} (${formatINR(highestDay.amount)})` : 'None'}
              </p>
            </div>
            {selectedDay && (
              <button onClick={() => setSelectedDay(null)} className="text-xs font-medium text-[#2563EB] hover:underline">
                Clear
              </button>
            )}
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <defs>
                  <linearGradient id="dashBarDark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111111" stopOpacity={1} />
                    <stop offset="100%" stopColor="#404040" stopOpacity={0.85} />
                  </linearGradient>
                  <linearGradient id="dashBarMuted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#A3A3A3" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#D4D4D4" stopOpacity={0.65} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#737373' }} />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: 'rgba(17, 17, 17, 0.04)', radius: 8 }}
                  formatter={(value: number) => [formatINR(value), 'Spent']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #EAEAEA', fontSize: '12px', boxShadow: '0 8px 24px -6px rgba(0,0,0,0.08)' }}
                />
                <Bar
                  dataKey="amount"
                  radius={[8, 8, 0, 0]}
                  animationDuration={900}
                  animationEasing="ease-out"
                  onClick={(d) => setSelectedDay(d.day === selectedDay ? null : d.day)}
                  className="cursor-pointer"
                >
                  {weeklyData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        selectedDay
                          ? entry.day === selectedDay
                            ? 'url(#dashBarDark)'
                            : '#E5E5E5'
                          : entry.amount === highestDay?.amount && entry.amount > 0
                            ? 'url(#dashBarDark)'
                            : 'url(#dashBarMuted)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        <BubbleCard id="chart-inc-exp" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Monthly Income vs Expenses</h2>
              <p className="text-xs text-[#737373]">Income, spending, and net savings trend</p>
            </div>
            <div className="flex gap-1 rounded-lg bg-[#F7F7F7] p-1 dark:bg-[#171717]">
              {([3, 6] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setTrendMonths(m)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    trendMonths === m ? 'bg-white text-[#111111] shadow-sm dark:bg-[#262626] dark:text-white' : 'text-[#737373]'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData}>
                <defs>
                  <linearGradient id="dashIncGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#16A34A" stopOpacity={0.65} />
                  </linearGradient>
                  <linearGradient id="dashExpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#111111" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#404040" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#737373' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#737373' }} />
                <Tooltip
                  cursor={{ fill: 'rgba(17, 17, 17, 0.04)', radius: 8 }}
                  formatter={(v: number) => formatINR(v)}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #EAEAEA', fontSize: '12px', boxShadow: '0 8px 24px -6px rgba(0,0,0,0.08)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="url(#dashIncGrad)" radius={[6, 6, 0, 0]} animationDuration={900} />
                <Bar dataKey="expenses" name="Expenses" fill="url(#dashExpGrad)" radius={[6, 6, 0, 0]} animationDuration={1000} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>
      </section>

      {/* Charts Row 2: Category Donut & Budget Utilisation */}
      <section className="flex flex-col gap-4">
        <BubbleCard id="chart-donut" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Expense Category Breakdown</h2>
              <p className="text-xs text-[#737373]">Click any category to filter transactions</p>
            </div>
          </div>
          {donutData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-[#737373]">
              No expenses recorded this month yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={2}
                      onClick={(entry) => navigate(`/transactions?category=${encodeURIComponent(entry.name)}`)}
                      className="cursor-pointer"
                    >
                      {donutData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2">
                {donutData.slice(0, 5).map((d) => (
                  <button
                    key={d.name}
                    onClick={() => navigate(`/transactions?category=${encodeURIComponent(d.name)}`)}
                    className="flex items-center justify-between text-xs hover:bg-[#F7F7F7] dark:hover:bg-[#171717] px-2 py-1 rounded-lg text-left"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                      <span className="truncate font-medium">{d.name}</span>
                    </span>
                    <span className="font-semibold tabular-nums shrink-0">{d.pct}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </BubbleCard>

        <BubbleCard id="chart-budgets" className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Budget Utilisation</h2>
              <p className="text-xs text-[#737373]">Active monthly category guardrails</p>
            </div>
            <Link to="/budgets" className="text-xs font-semibold text-[#111111] dark:text-white hover:underline flex items-center gap-1">
              Manage <ArrowUpRight size={13} />
            </Link>
          </div>
          {budgets.length === 0 ? (
            <EmptyState title="No budgets configured" description="Create a monthly budget to track spending limits." />
          ) : (
            <div className="flex flex-col gap-3.5">
              {budgets.slice(0, 4).map((b) => {
                const m = calculateBudgetMetrics(b, transactions);
                const barColor =
                  m.alertLevel === 'critical'
                    ? '#DC2626'
                    : m.alertLevel === 'high' || m.alertLevel === 'warning'
                      ? '#F59E0B'
                      : '#111111';
                return (
                  <div key={b.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{b.name}</span>
                      <span className="tabular-nums text-[#737373]">
                        <strong className="text-[#111111] dark:text-white">{formatINR(m.spent)}</strong> / {formatINR(m.effectiveLimit)} ({m.usagePct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#F7F7F7] dark:bg-[#262626] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, m.usagePct)}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </BubbleCard>
      </section>

      {/* Bottom Row: Recent 5 Transactions & Financial Insights */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Recent Transactions</h2>
            <Link to="/transactions" className="text-xs font-semibold text-[#111111] dark:text-white hover:underline">
              View all
            </Link>
          </div>
          {recentTx.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description="Record your first income or expense to populate your dashboard."
              action={<Link to="/transactions/new"><Button size="sm">Add transaction</Button></Link>}
            />
          ) : (
            <div className="flex flex-col gap-2">
              {recentTx.map((t) => {
                const isIncome = t.type === 'income';
                return (
                  <BubbleCard key={t.id} id={`dash-tx-${t.id}`} className="p-3.5">
                    <Link to={`/transactions/${t.id}`} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryIcon category={t.category} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{t.title}</p>
                          <p className="text-xs text-[#737373]">
                            {t.category} · {formatDateDisplay(t.transaction_date, dateFmt)}
                          </p>
                        </div>
                      </div>
                      <span className={`text-sm font-bold tabular-nums shrink-0 ${isIncome ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                        {isIncome ? '+' : '-'}{formatINR(t.amount)}
                      </span>
                    </Link>
                  </BubbleCard>
                );
              })}
            </div>
          )}
        </div>

        <BubbleCard id="dash-insights" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#2563EB]" />
              <h2 className="text-base font-bold">Financial Insights</h2>
            </div>
            <Badge variant="info">Live Data</Badge>
          </div>
          <ul className="flex flex-col gap-2.5 text-sm text-[#111111] dark:text-neutral-200">
            {insights.map((ins, i) => (
              <li key={i} className="rounded-xl bg-[#F7F7F7] dark:bg-[#171717] px-3.5 py-2.5 text-xs leading-relaxed">
                {ins}
              </li>
            ))}
          </ul>
          <Link to="/analytics" className="mt-auto text-xs font-semibold text-[#111111] dark:text-white hover:underline flex items-center gap-1">
            Open full analytics <ArrowUpRight size={13} />
          </Link>
        </BubbleCard>
      </section>
    </div>
  );
}
