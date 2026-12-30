import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, ArrowLeft, PiggyBank, Trash2, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { Badge, Button, ConfirmModal, EmptyState, Input, Select, Textarea } from '@/components/ui/Primitives';
import { formatDateDisplay, formatINR, todayISO } from '@/lib/utils';

export function SavingsOverviewPage() {
  const { savingsGoals } = useApp();
  const totalSaved = savingsGoals.reduce((sum, g) => sum + g.current_amount, 0);
  const totalTarget = savingsGoals.reduce((sum, g) => sum + g.target_amount, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Savings Goals</h1>
          <p className="text-sm text-[#737373]">
            Saved {formatINR(totalSaved)} of {formatINR(totalTarget)} total target.
          </p>
        </div>
        <Link to="/savings/new"><Button size="sm"><Plus size={16} /> Create goal</Button></Link>
      </div>

      {savingsGoals.length === 0 ? (
        <EmptyState
          title="No savings goals yet"
          description="Set a goal for a laptop, smartphone, college fees, travel, or emergency savings."
          action={<Link to="/savings/new"><Button>Create goal</Button></Link>}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {savingsGoals.map((g) => {
            const pct = g.target_amount > 0 ? Math.min(100, (g.current_amount / g.target_amount) * 100) : 0;
            const remaining = Math.max(0, g.target_amount - g.current_amount);
            return (
              <BubbleCard key={g.id} id={`goal-${g.id}`} className="flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F7] text-[#111111] dark:bg-[#262626] dark:text-white">
                      <PiggyBank size={20} />
                    </span>
                    <div>
                      <Link to={`/savings/${g.id}`} className="text-base font-bold hover:underline">
                        {g.title}
                      </Link>
                      <p className="text-xs text-[#737373]">{g.category}</p>
                    </div>
                  </div>
                  <Badge variant={g.status === 'completed' || pct >= 100 ? 'success' : 'default'}>
                    {g.status === 'completed' ? 'Completed' : `${pct.toFixed(0)}%`}
                  </Badge>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                    <span className="font-semibold">{formatINR(g.current_amount)}</span>
                    <span className="text-[#737373]">of {formatINR(g.target_amount)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F7F7F7] dark:bg-[#262626] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A34A] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#EAEAEA] dark:border-[#262626]">
                  <span className="text-[#737373]">Left: <strong className="tabular-nums text-[#111111] dark:text-white">{formatINR(remaining)}</strong></span>
                  <Link to={`/savings/${g.id}`} className="font-semibold text-[#111111] dark:text-white hover:underline">Manage</Link>
                </div>
              </BubbleCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CreateSavingsGoalPage() {
  const { addSavingsGoal, addToast } = useApp();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Education');
  const [target, setTarget] = useState('');
  const [initial, setInitial] = useState('0');
  const [targetDate, setTargetDate] = useState('2027-06-30');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(target);
    if (!title.trim() || !targetNum || targetNum <= 0) return;
    const initNum = Math.max(0, Number(initial) || 0);
    await addSavingsGoal({
      title: title.trim(),
      category: category.trim() || 'General',
      target_amount: targetNum,
      current_amount: initNum,
      target_date: targetDate,
      icon: 'piggy-bank',
      color: '#111111',
      notes: notes.trim(),
      status: initNum >= targetNum ? 'completed' : 'active',
    });
    addToast(`Savings goal "${title.trim()}" created.`);
    navigate('/savings');
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <h1 className="text-2xl font-bold">Create savings goal</h1>
      </div>
      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Goal name" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. New Laptop" required />
          <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Education, Travel, Safety..." />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Target amount (₹)" type="number" min="1" value={target} onChange={(e) => setTarget(e.target.value)} required />
            <Input label="Initial saved (₹)" type="number" min="0" value={initial} onChange={(e) => setInitial(e.target.value)} />
          </div>
          <Input label="Target date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
          <Textarea label="Description" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit">Create goal</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SavingsGoalDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { savingsGoals, contributions, addContribution, updateSavingsGoal, deleteSavingsGoal, user, addToast } = useApp();
  const [amount, setAmount] = useState('');
  const [contribType, setContribType] = useState<'deposit' | 'withdrawal'>('deposit');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const goal = savingsGoals.find((g) => g.id === id);
  if (!goal) {
    return (
      <EmptyState
        title="Savings goal not found"
        description="It may have been removed."
        action={<Link to="/savings"><Button>Back to savings</Button></Link>}
      />
    );
  }

  const goalContribs = contributions.filter((c) => c.goal_id === goal.id);
  const pct = goal.target_amount > 0 ? Math.min(100, (goal.current_amount / goal.target_amount) * 100) : 0;
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const handleAddContrib = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    if (contribType === 'withdrawal' && amt > goal.current_amount) {
      addToast('Cannot withdraw more than current saved amount.', 'error');
      return;
    }
    await addContribution(goal.id, amt, contribType, date, note.trim());
    setAmount('');
    setNote('');
    addToast(`${contribType === 'deposit' ? 'Added' : 'Withdrew'} ${formatINR(amt)}.`);
  };

  const handleMarkCompleted = async () => {
    await updateSavingsGoal(goal.id, { status: 'completed' });
    addToast('Goal marked as completed!');
  };

  const handleDelete = async () => {
    await deleteSavingsGoal(goal.id);
    addToast('Savings goal deleted.', 'info');
    navigate('/savings');
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/savings')}><ArrowLeft size={16} /> Back</Button>
        <div className="flex gap-2">
          {goal.status !== 'completed' && (
            <Button variant="outline" size="sm" onClick={handleMarkCompleted}>
              <CheckCircle2 size={14} /> Mark completed
            </Button>
          )}
          <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}><Trash2 size={14} /> Delete</Button>
        </div>
      </div>

      <BubbleCard id={`sg-detail-${goal.id}`} className="p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{goal.title}</h1>
            <p className="text-xs text-[#737373]">{goal.category} · Target {formatDateDisplay(goal.target_date, dateFmt)}</p>
          </div>
          <Badge variant={goal.status === 'completed' || pct >= 100 ? 'success' : 'default'}>
            {goal.status === 'completed' ? 'Completed' : `${pct.toFixed(1)}%`}
          </Badge>
        </div>
        <div className="w-full h-2.5 rounded-full bg-[#F7F7F7] dark:bg-[#262626] overflow-hidden">
          <div className="h-full rounded-full bg-[#16A34A] transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm pt-2">
          <div><p className="text-xs text-[#737373]">Saved</p><p className="text-lg font-bold text-[#16A34A] tabular-nums">{formatINR(goal.current_amount)}</p></div>
          <div><p className="text-xs text-[#737373]">Remaining</p><p className="text-lg font-bold tabular-nums">{formatINR(remaining)}</p></div>
          <div><p className="text-xs text-[#737373]">Target</p><p className="text-lg font-bold tabular-nums">{formatINR(goal.target_amount)}</p></div>
        </div>
      </BubbleCard>

      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <h2 className="text-base font-bold mb-1">Add or withdraw contribution</h2>
        <p className="text-xs text-[#737373] mb-4">Tracked separately from expenses to avoid double counting.</p>
        <form onSubmit={handleAddContrib} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <Select label="Action" value={contribType} onChange={(e) => setContribType(e.target.value as 'deposit' | 'withdrawal')}>
            <option value="deposit">Deposit (+)</option>
            <option value="withdrawal">Withdraw (-)</option>
          </Select>
          <Input label="Amount (₹)" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          <Input label="Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Scholarship" />
          <Button type="submit">Save</Button>
        </form>
      </div>

      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <h2 className="text-base font-bold mb-3">Contribution history</h2>
        {goalContribs.length === 0 ? (
          <p className="text-sm text-[#737373]">No contributions recorded yet.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {goalContribs.map((c) => {
              const isDep = c.contribution_type !== 'withdrawal';
              return (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F7F7F7] dark:bg-[#171717] text-sm">
                  <div>
                    <p className="font-semibold">{c.note || (isDep ? 'Deposit' : 'Withdrawal')}</p>
                    <p className="text-xs text-[#737373]">{formatDateDisplay(c.contribution_date, dateFmt)}</p>
                  </div>
                  <span className={`font-bold tabular-nums ${isDep ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                    {isDep ? '+' : '-'}{formatINR(c.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete savings goal?"
        description="This goal and its contribution history will be removed."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
