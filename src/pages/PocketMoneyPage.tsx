import React, { useState } from 'react';
import { Wallet, Plus, Calculator } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Button, Input, Select } from '@/components/ui/Primitives';
import { INCOME_CATEGORIES, PAYMENT_METHODS } from '@/lib/constants';
import {
  buildMonthlyTrend,
  calculateMonthBudgetSummary,
  calculatePocketMoneyMetrics,
  filterTransactionsByMonth,
} from '@/lib/calculations';
import { formatDateDisplay, formatINR, formatMonthLabel, getRecentMonthKeys, todayISO } from '@/lib/utils';
import type { PaymentMethod } from '@/types';

export function PocketMoneyPage() {
  const { transactions, selectedMonth, user, addTransaction, updateProfile, addToast } = useApp();
  const monthTx = filterTransactionsByMonth(transactions, selectedMonth);
  const pm = calculatePocketMoneyMetrics(monthTx, selectedMonth);
  const budgetLimit = user?.monthly_budget_limit ?? 12000;
  const summary = calculateMonthBudgetSummary(selectedMonth, monthTx, budgetLimit);
  const trend = buildMonthlyTrend(transactions, getRecentMonthKeys(6));

  // Quick Record Pocket Money
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [cat, setCat] = useState('Pocket money');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [date, setDate] = useState(todayISO());

  // Student Planner Targets
  const [spendTarget, setSpendTarget] = useState(String(user?.monthly_budget_limit || 12000));
  const [saveTarget, setSaveTarget] = useState(String(user?.savings_target || 3000));
  const [dailyLimit, setDailyLimit] = useState(String(user?.daily_spending_limit || 400));
  const [weeklyLimit, setWeeklyLimit] = useState(String(user?.weekly_spending_limit || 2800));

  const allowanceHistory = monthTx.filter((t) => t.type === 'income');
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const handleRecordAllowance = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) return;
    await addTransaction({
      title: title.trim() || cat,
      type: 'income',
      amount: num,
      category: cat,
      transaction_date: date,
      payment_method: method,
      description: `${cat} recorded via Pocket Money Manager`,
    });
    setTitle('');
    setAmount('');
    addToast(`Recorded ${formatINR(num)} in ${cat}.`);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      monthly_budget_limit: Number(spendTarget) || 12000,
      savings_target: Number(saveTarget) || 3000,
      daily_spending_limit: Number(dailyLimit) || 400,
      weekly_spending_limit: Number(weeklyLimit) || 2800,
    });
    addToast('Student financial plan updated.');
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Pocket Money &amp; Student Planner</h1>
        <p className="text-sm text-[#737373]">
          Track allowances, scholarships, and daily spending limits for {formatMonthLabel(selectedMonth)}.
        </p>
      </div>

      {/* 4 Pocket Money KPIs (2x2 Mobile App Grid) */}
      <div className="grid grid-cols-2 gap-3">
        <BubbleCard id="pm-rec">
          <p className="text-xs text-[#737373]">Allowance Received</p>
          <p className="text-2xl font-bold text-[#16A34A] mt-1">
            <AnimatedCounter value={pm.received} />
          </p>
        </BubbleCard>
        <BubbleCard id="pm-spent">
          <p className="text-xs text-[#737373]">Allowance Spent</p>
          <p className="text-2xl font-bold text-[#DC2626] mt-1">
            <AnimatedCounter value={pm.spent} />
          </p>
        </BubbleCard>
        <BubbleCard id="pm-rem">
          <p className="text-xs text-[#737373]">Remaining Allowance</p>
          <p className="text-2xl font-bold mt-1">
            <AnimatedCounter value={pm.remaining} />
          </p>
        </BubbleCard>
        <BubbleCard id="pm-daily">
          <p className="text-xs text-[#737373]">Recommended Daily Spend</p>
          <p className="text-2xl font-bold text-[#2563EB] mt-1">
            <AnimatedCounter value={summary.dailySafeToSpend} suffix=" / day" />
          </p>
          <p className="text-[11px] text-[#737373] mt-0.5">
            {summary.daysRemaining} day(s) left · Avg: {formatINR(pm.dailyAvg)}/day
          </p>
        </BubbleCard>
      </div>

      {/* Record Pocket Money + Student Planner */}
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
          <div className="flex items-center gap-2 mb-4">
            <Wallet size={18} />
            <h2 className="text-base font-bold">Record Pocket Money / Income</h2>
          </div>
          <form onSubmit={handleRecordAllowance} className="flex flex-col gap-3.5">
            <Input label="Description" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Monthly Pocket Money" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Amount (₹)" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Source" value={cat} onChange={(e) => setCat(e.target.value)}>
                {INCOME_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Select label="Method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </Select>
            </div>
            <Button type="submit" className="mt-1"><Plus size={16} /> Record allowance</Button>
          </form>
        </div>

        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
          <div className="flex items-center gap-2 mb-4">
            <Calculator size={18} />
            <h2 className="text-base font-bold">Student Financial Planner</h2>
          </div>
          <form onSubmit={handleSavePlan} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Monthly spending target (₹)" type="number" min="0" value={spendTarget} onChange={(e) => setSpendTarget(e.target.value)} />
              <Input label="Monthly savings target (₹)" type="number" min="0" value={saveTarget} onChange={(e) => setSaveTarget(e.target.value)} />
              <Input label="Daily spending limit (₹)" type="number" min="0" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} />
              <Input label="Weekly spending limit (₹)" type="number" min="0" value={weeklyLimit} onChange={(e) => setWeeklyLimit(e.target.value)} />
            </div>
            <div className="rounded-xl bg-[#F7F7F7] dark:bg-[#171717] p-3 text-xs text-[#737373]">
              With <strong className="text-[#111111] dark:text-white">{formatINR(Math.max(0, summary.remaining))}</strong> remaining and{' '}
              <strong className="text-[#111111] dark:text-white">{summary.daysRemaining}</strong> days left, your recommended daily spend is{' '}
              <strong className="text-[#16A34A]">{formatINR(summary.dailySafeToSpend)} / day</strong>.
            </div>
            <Button type="submit" variant="outline">Save planner targets</Button>
          </form>
        </div>
      </div>

      {/* Allowance Utilisation Chart & History */}
      <div className="flex flex-col gap-4">
        <BubbleCard id="pm-chart" className="flex flex-col gap-3">
          <h2 className="text-base font-bold">Allowance Utilisation Across Months</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAEAEA" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Bar dataKey="income" name="Received" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Spent" fill="#111111" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BubbleCard>

        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5 dark:bg-[#111111] dark:border-[#262626]">
          <h2 className="text-base font-bold mb-3">Monthly Allowance History</h2>
          {allowanceHistory.length === 0 ? (
            <p className="text-sm text-[#737373]">No income recorded for this month.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {allowanceHistory.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F7F7F7] dark:bg-[#171717] text-sm">
                  <div>
                    <p className="font-semibold">{t.title}</p>
                    <p className="text-xs text-[#737373]">{t.category} · {formatDateDisplay(t.transaction_date, dateFmt)}</p>
                  </div>
                  <span className="font-bold text-[#16A34A] tabular-nums">+{formatINR(t.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
