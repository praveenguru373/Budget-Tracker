import React, { useState } from 'react';
import { Plus, CreditCard, Trash2, PauseCircle, XCircle, PlayCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { AnimatedCounter } from '@/components/AnimatedCounter';
import { Badge, Button, EmptyState, Input, Select } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/lib/constants';
import { formatDateDisplay, formatINR, todayISO } from '@/lib/utils';
import type { PaymentMethod, SubscriptionFrequency } from '@/types';

export function SubscriptionsPage() {
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription, user, addToast } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [freq, setFreq] = useState<SubscriptionFrequency>('monthly');
  const [nextDate, setNextDate] = useState(todayISO());
  const [category, setCategory] = useState('Entertainment');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');

  const dateFmt = user?.date_format || 'DD/MM/YYYY';
  const activeSubs = subscriptions.filter((s) => s.status === 'active');

  const monthlyCost = activeSubs.reduce((sum, s) => {
    if (s.billing_frequency === 'weekly') return sum + s.amount * 4.33;
    if (s.billing_frequency === 'yearly') return sum + s.amount / 12;
    return sum + s.amount;
  }, 0);
  const yearlyCost = monthlyCost * 12;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!name.trim() || !num || num <= 0) return;
    await addSubscription({
      name: name.trim(),
      amount: num,
      billing_frequency: freq,
      next_billing_date: nextDate,
      category,
      payment_method: method,
      status: 'active',
      notes: notes.trim(),
    });
    setName('');
    setAmount('');
    setNotes('');
    setShowForm(false);
    addToast(`Subscription "${name.trim()}" added.`);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Subscriptions</h1>
          <p className="text-sm text-[#737373]">Track streaming, cloud storage, and student software plans.</p>
        </div>
        <Button size="sm" onClick={() => setShowForm((s) => !s)}>
          <Plus size={16} /> {showForm ? 'Close' : 'Add subscription'}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <BubbleCard id="sub-active">
          <p className="text-xs text-[#737373]">Active Subscriptions</p>
          <p className="text-2xl font-bold mt-1">{activeSubs.length}</p>
        </BubbleCard>
        <BubbleCard id="sub-mo">
          <p className="text-xs text-[#737373]">Monthly Cost (est.)</p>
          <p className="text-2xl font-bold text-[#DC2626] mt-1"><AnimatedCounter value={monthlyCost} /></p>
        </BubbleCard>
        <BubbleCard id="sub-yr">
          <p className="text-xs text-[#737373]">Yearly Estimated Cost</p>
          <p className="text-2xl font-bold mt-1"><AnimatedCounter value={yearlyCost} /></p>
        </BubbleCard>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="rounded-2xl border border-[#EAEAEA] bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 dark:bg-[#111111] dark:border-[#262626]">
          <Input label="Subscription name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Spotify Student" required />
          <Input label="Amount (₹)" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <Select label="Billing frequency" value={freq} onChange={(e) => setFreq(e.target.value as SubscriptionFrequency)}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </Select>
          <Input label="Next billing date" type="date" value={nextDate} onChange={(e) => setNextDate(e.target.value)} required />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
            {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <div className="sm:col-span-3 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">Save subscription</Button>
          </div>
        </form>
      )}

      {subscriptions.length === 0 ? (
        <EmptyState
          title="No subscriptions tracked"
          description="Add your monthly or yearly plans to monitor upcoming renewals."
          action={<Button onClick={() => setShowForm(true)}>Add subscription</Button>}
        />
      ) : (
        <div className="flex flex-col gap-3.5">
          {subscriptions.map((s) => (
            <BubbleCard key={s.id} id={`sub-${s.id}`} className="flex flex-col gap-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#111111] dark:bg-[#262626] dark:text-white">
                    <CreditCard size={18} />
                  </span>
                  <div>
                    <p className="font-bold text-sm">{s.name}</p>
                    <p className="text-xs text-[#737373] capitalize">
                      {s.billing_frequency} · {s.payment_method} · Next: {formatDateDisplay(s.next_billing_date, dateFmt)}
                    </p>
                  </div>
                </div>
                <Badge variant={s.status === 'active' ? 'success' : s.status === 'inactive' ? 'warning' : 'danger'}>
                  {s.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA] dark:border-[#262626]">
                <span className="text-lg font-bold tabular-nums">{formatINR(s.amount)}</span>
                <div className="flex gap-1.5">
                  {s.status === 'active' ? (
                    <Button variant="outline" size="sm" onClick={() => updateSubscription(s.id, { status: 'inactive' })}>
                      <PauseCircle size={13} /> Pause
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => updateSubscription(s.id, { status: 'active' })}>
                      <PlayCircle size={13} /> Activate
                    </Button>
                  )}
                  {s.status !== 'cancelled' && (
                    <Button variant="outline" size="sm" onClick={() => updateSubscription(s.id, { status: 'cancelled' })}>
                      <XCircle size={13} /> Cancel
                    </Button>
                  )}
                  <button onClick={() => deleteSubscription(s.id)} className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded-lg">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </BubbleCard>
          ))}
        </div>
      )}
    </div>
  );
}
