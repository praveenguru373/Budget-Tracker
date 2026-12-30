import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, ArrowLeft, AlertTriangle, Bell, CheckCheck, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Badge, Button, ConfirmModal, EmptyState, Input, Select } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { calculateBudgetMetrics } from '@/lib/calculations';
import { currentMonthKey, formatDateDisplay, formatINR, getMonthBounds } from '@/lib/utils';
import type { BudgetPeriod } from '@/types';

export function BudgetOverviewPage() {
  const { budgets, transactions } = useApp();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Budgets</h1>
          <p className="text-sm text-[#737373]">Manage category limits, forecasts, and rollovers.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/budgets/alerts"><Button variant="outline" size="sm"><Bell size={15} /> Alerts</Button></Link>
          <Link to="/budgets/new"><Button size="sm"><Plus size={15} /> Create budget</Button></Link>
        </div>
      </div>

      {budgets.length === 0 ? (
        <EmptyState
          title="No budgets created yet"
          description="Create a monthly or category budget to track your spending limits."
          action={<Link to="/budgets/new"><Button>Create budget</Button></Link>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {budgets.map((b) => {
            const m = calculateBudgetMetrics(b, transactions);
            const barColor =
              m.alertLevel === 'critical'
                ? '#DC2626'
                : m.alertLevel === 'high' || m.alertLevel === 'warning'
                  ? '#F59E0B'
                  : m.alertLevel === 'info'
                    ? '#2563EB'
                    : '#111111';
            return (
              <BubbleCard key={b.id} id={`budget-${b.id}`} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={b.category === 'All' ? 'Bills' : b.category} />
                    <div>
                      <Link to={`/budgets/${b.id}`} className="text-base font-bold hover:underline">
                        {b.name}
                      </Link>
                      <p className="text-xs text-[#737373] capitalize">
                        {b.period} · {b.category} {b.rollover_enabled ? '· Rollover' : ''}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      m.alertLevel === 'critical' || m.alertLevel === 'high'
                        ? 'danger'
                        : m.alertLevel === 'warning'
                          ? 'warning'
                          : m.alertLevel === 'info'
                            ? 'info'
                            : 'success'
                    }
                  >
                    {m.usagePct.toFixed(0)}%
                  </Badge>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                    <span className="font-semibold">{formatINR(m.spent)} spent</span>
                    <span className="text-[#737373]">of {formatINR(m.effectiveLimit)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F7F7F7] dark:bg-[#262626] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, m.usagePct)}%`, backgroundColor: barColor }}
                    />
                  </div>
                </div>

                <div className="text-[11px] text-[#737373] flex items-center justify-between">
                  <span>Projected (est.): <strong className="text-[#111111] dark:text-white tabular-nums">{formatINR(m.projectedSpend)}</strong></span>
                  <Link to={`/budgets/${b.id}`} className="font-semibold text-[#111111] dark:text-white hover:underline">
                    Details
                  </Link>
                </div>
              </BubbleCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CreateBudgetPage() {
  const { addBudget, addToast } = useApp();
  const navigate = useNavigate();
  const bounds = getMonthBounds(currentMonthKey());

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('4000');
  const [period, setPeriod] = useState<BudgetPeriod>('monthly');
  const [startDate, setStartDate] = useState(bounds.start);
  const [endDate, setEndDate] = useState(bounds.end);
  const [threshold, setThreshold] = useState('75');
  const [rollover, setRollover] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const limitNum = Number(limit);
    if (!name.trim() || !limitNum || limitNum <= 0) return;
    await addBudget({
      name: name.trim(),
      category,
      limit_amount: limitNum,
      period,
      start_date: startDate,
      end_date: endDate,
      alert_threshold_pct: Number(threshold) || 75,
      rollover_enabled: rollover,
    });
    addToast(`Budget "${name.trim()}" created.`);
    navigate('/budgets');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <h1 className="text-2xl font-bold">Create budget</h1>
      </div>
      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Budget name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Monthly Food Limit" required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">All categories (Overall)</option>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Limit amount (₹)" type="number" min="1" value={limit} onChange={(e) => setLimit(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Period" value={period} onChange={(e) => setPeriod(e.target.value as BudgetPeriod)}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="custom">Custom</option>
            </Select>
            <Input label="Custom alert threshold (%)" type="number" min="1" max="100" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Start date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#737373] cursor-pointer">
            <input type="checkbox" checked={rollover} onChange={(e) => setRollover(e.target.checked)} className="rounded border-[#EAEAEA]" />
            Carry forward unused budget from previous month (Rollover)
          </label>
          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit">Create budget</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BudgetDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { budgets, transactions, deleteBudget, user, addToast } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const budget = budgets.find((b) => b.id === id);
  if (!budget) {
    return (
      <EmptyState
        title="Budget not found"
        description="It may have been deleted."
        action={<Link to="/budgets"><Button>Back to budgets</Button></Link>}
      />
    );
  }

  const m = calculateBudgetMetrics(budget, transactions);
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const handleDelete = async () => {
    await deleteBudget(budget.id);
    addToast('Budget deleted.', 'info');
    navigate('/budgets');
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/budgets')}><ArrowLeft size={16} /> Back</Button>
        <div className="flex gap-2">
          <Link to={`/budgets/${budget.id}/edit`}><Button variant="outline" size="sm"><Pencil size={14} /> Edit</Button></Link>
          <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}><Trash2 size={14} /> Delete</Button>
        </div>
      </div>

      <BubbleCard id={`bd-detail-${budget.id}`} className="p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CategoryIcon category={budget.category === 'All' ? 'Bills' : budget.category} size="lg" />
            <div>
              <h1 className="text-2xl font-bold">{budget.name}</h1>
              <p className="text-xs text-[#737373] capitalize">
                {budget.period} · {formatDateDisplay(budget.start_date, dateFmt)} to {formatDateDisplay(budget.end_date, dateFmt)}
              </p>
            </div>
          </div>
          <Badge variant={m.alertLevel === 'ok' ? 'success' : m.alertLevel === 'info' ? 'info' : m.alertLevel === 'warning' ? 'warning' : 'danger'}>
            {m.usagePct.toFixed(1)}% used
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#EAEAEA] dark:border-[#262626]">
          <div><p className="text-xs text-[#737373]">Effective Limit</p><p className="text-lg font-bold tabular-nums">{formatINR(m.effectiveLimit)}</p></div>
          <div><p className="text-xs text-[#737373]">Spent</p><p className="text-lg font-bold text-[#DC2626] tabular-nums">{formatINR(m.spent)}</p></div>
          <div><p className="text-xs text-[#737373]">Remaining</p><p className="text-lg font-bold text-[#16A34A] tabular-nums">{formatINR(m.remaining)}</p></div>
          <div><p className="text-xs text-[#737373]">Projected (est.)</p><p className="text-lg font-bold tabular-nums">{formatINR(m.projectedSpend)}</p></div>
        </div>

        <div>
          <h2 className="text-base font-bold mb-3">Eligible expenses ({m.eligibleTransactions.length})</h2>
          {m.eligibleTransactions.length === 0 ? (
            <p className="text-sm text-[#737373]">No expenses recorded in this budget period yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {m.eligibleTransactions.map((t) => (
                <Link key={t.id} to={`/transactions/${t.id}`} className="flex items-center justify-between p-3 rounded-xl bg-[#F7F7F7] dark:bg-[#171717]">
                  <div>
                    <p className="text-sm font-semibold">{t.title}</p>
                    <p className="text-xs text-[#737373]">{formatDateDisplay(t.transaction_date, dateFmt)}</p>
                  </div>
                  <span className="text-sm font-bold text-[#DC2626] tabular-nums">-{formatINR(t.amount)}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </BubbleCard>

      <ConfirmModal
        open={confirmOpen}
        title="Delete budget?"
        description="Your transactions will remain intact; only this budget limit will be removed."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export function EditBudgetPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { budgets, updateBudget, addToast } = useApp();
  const existing = budgets.find((b) => b.id === id);

  const [name, setName] = useState(existing?.name || '');
  const [limit, setLimit] = useState(String(existing?.limit_amount || ''));
  const [threshold, setThreshold] = useState(String(existing?.alert_threshold_pct || 75));
  const [rollover, setRollover] = useState(Boolean(existing?.rollover_enabled));

  if (!existing) return <EmptyState title="Budget not found" description="Could not locate this budget." />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBudget(existing.id, {
      name: name.trim(),
      limit_amount: Number(limit) || existing.limit_amount,
      alert_threshold_pct: Number(threshold) || 75,
      rollover_enabled: rollover,
    });
    addToast('Budget updated.');
    navigate(`/budgets/${existing.id}`);
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <h1 className="text-2xl font-bold">Edit budget</h1>
      </div>
      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Budget name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Limit amount (₹)" type="number" min="1" value={limit} onChange={(e) => setLimit(e.target.value)} required />
          <Input label="Alert threshold (%)" type="number" min="1" max="100" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          <label className="flex items-center gap-2 text-xs text-[#737373] cursor-pointer">
            <input type="checkbox" checked={rollover} onChange={(e) => setRollover(e.target.checked)} />
            Enable unused budget rollover
          </label>
          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BudgetAlertsPage() {
  const { budgets, transactions, notifications, markNotificationRead, markAllNotificationsRead, user } = useApp();
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const liveAlerts = budgets
    .map((b) => ({ budget: b, metrics: calculateBudgetMetrics(b, transactions) }))
    .filter((item) => item.metrics.alertLevel !== 'ok');

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications & Alerts</h1>
          <p className="text-sm text-[#737373]">Budget alerts trigger at 50%, 75%, 90%, and 100% usage.</p>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            <CheckCheck size={15} /> Mark all read
          </Button>
        )}
      </div>

      {liveAlerts.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-bold">Active thresholds</h2>
          {liveAlerts.map(({ budget, metrics }) => (
            <BubbleCard key={budget.id} id={`alert-live-${budget.id}`} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#111111]">
                  <AlertTriangle size={18} className={metrics.alertLevel === 'critical' || metrics.alertLevel === 'high' ? 'text-[#DC2626]' : 'text-[#F59E0B]'} />
                </span>
                <div>
                  <p className="font-semibold text-sm">{budget.name}</p>
                  <p className="text-xs text-[#737373]">
                    {formatINR(metrics.spent)} of {formatINR(metrics.effectiveLimit)} ({metrics.usagePct.toFixed(1)}%)
                  </p>
                </div>
              </div>
              <Badge variant={metrics.alertLevel === 'info' ? 'info' : metrics.alertLevel === 'warning' ? 'warning' : 'danger'}>
                {metrics.alertLevel === 'critical' ? '100% Limit' : metrics.alertLevel === 'high' ? '90% High' : metrics.alertLevel === 'warning' ? '75% Warning' : '50% Milestone'}
              </Badge>
            </BubbleCard>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-base font-bold">Notification history</h2>
        {notifications.length === 0 ? (
          <EmptyState title="All clear!" description="No notifications yet." />
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`cursor-pointer rounded-2xl border p-4 transition-colors ${
                n.is_read
                  ? 'border-[#EAEAEA] bg-white dark:bg-[#111111] opacity-65'
                  : 'border-[#111111] bg-white dark:bg-[#171717]'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{n.title}</p>
                <span className="text-[11px] text-[#737373]">{formatDateDisplay(n.created_at.slice(0, 10), dateFmt)}</span>
              </div>
              <p className="text-xs text-[#737373] mt-1">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
