import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  CreditCard,
  Tag,
  Upload,
  Repeat,
  Pause,
  Play,
  XCircle,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Badge, Button, ConfirmModal, EmptyState, Input, Select, Textarea } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '@/lib/constants';
import { formatDateDisplay, formatINR, todayISO } from '@/lib/utils';
import type { Category, PaymentMethod, RecurringFrequency, TransactionType } from '@/types';

/* Add Transaction + Receipt Upload */
export function AddTransactionPage() {
  const [params] = useSearchParams();
  const initialType: TransactionType = params.get('type') === 'income' ? 'income' : 'expense';
  const { addTransaction, uploadReceipt, customCategories, addToast } = useApp();
  const navigate = useNavigate();

  const [type, setType] = useState<TransactionType>(initialType);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(initialType === 'income' ? 'Pocket money' : 'Food');
  const [date, setDate] = useState(todayISO());
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const customForType = customCategories.filter((c) => c.type === type).map((c) => c.name);
  const categories = [...(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES), ...customForType];

  const handleTypeChange = (next: TransactionType) => {
    setType(next);
    setCategory(next === 'income' ? 'Pocket money' : 'Food');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Receipt image must be under 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadReceipt(file);
      setReceiptUrl(url);
      addToast('Receipt attached.');
    } catch {
      setError('Failed to upload receipt.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const num = Number(amount);
    if (!title.trim()) {
      setError('Please enter a description / title.');
      return;
    }
    if (!num || num <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }
    await addTransaction({
      title: title.trim(),
      type,
      amount: num,
      category,
      transaction_date: date,
      payment_method: method,
      description: description.trim() || title.trim(),
      notes: notes.trim(),
      receipt_url: receiptUrl || undefined,
    });
    addToast(`Transaction saved — ${formatINR(num)}`);
    navigate('/transactions');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <h1 className="text-2xl font-bold">Add transaction</h1>
      </div>

      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F7F7F7] dark:bg-[#171717] mb-5">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
              type === 'expense' ? 'bg-[#111111] text-white dark:bg-white dark:text-[#111111]' : 'text-[#737373]'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
              type === 'income' ? 'bg-[#16A34A] text-white' : 'text-[#737373]'
            }`}
          >
            Income
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <div className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#DC2626] font-medium">{error}</div>}
          <Input label="Description / Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === 'income' ? 'Monthly Pocket Money' : 'Campus Canteen Lunch'} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Amount (₹)" type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="150" required />
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
          </div>
          <Textarea label="Notes (optional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Extra details..." />

          <div>
            <label className="text-xs font-semibold text-[#111111] dark:text-neutral-200 block mb-1.5">Receipt attachment (optional)</label>
            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#EAEAEA] bg-[#F7F7F7]/60 px-4 py-3 text-xs font-medium text-[#737373] cursor-pointer hover:border-[#111111] dark:bg-[#171717] dark:border-[#262626]">
              <Upload size={15} />
              <span>{uploading ? 'Uploading...' : receiptUrl ? 'Receipt attached (click to replace)' : 'Upload receipt image (PNG/JPG, max 5MB)'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" disabled={uploading}>Save transaction</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* Transaction History + Recurring Transactions Tab */
export function TransactionHistoryPage() {
  const [params] = useSearchParams();
  const {
    transactions,
    deleteTransaction,
    recurringTransactions,
    addRecurring,
    updateRecurring,
    deleteRecurring,
    customCategories,
    user,
    addToast,
  } = useApp();

  const [tab, setTab] = useState<'all' | 'recurring'>('all');
  const [search, setSearch] = useState(params.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [catFilter, setCatFilter] = useState(params.get('category') || 'all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amt_desc' | 'amt_asc'>('date_desc');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Recurring form state
  const [showRecForm, setShowRecForm] = useState(false);
  const [recTitle, setRecTitle] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recType, setRecType] = useState<TransactionType>('expense');
  const [recCat, setRecCat] = useState('Food');
  const [recFreq, setRecFreq] = useState<RecurringFrequency>('monthly');
  const [recStart, setRecStart] = useState(todayISO());

  const pageSize = 15;
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const allCategories = [
    ...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES, ...customCategories.map((c) => c.name)]),
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((t) => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (catFilter !== 'all' && t.category !== catFilter) return false;
        if (dateFilter && t.transaction_date !== dateFilter) return false;
        if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q) && !(t.description || '').toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') return b.transaction_date.localeCompare(a.transaction_date);
        if (sortBy === 'date_asc') return a.transaction_date.localeCompare(b.transaction_date);
        if (sortBy === 'amt_desc') return b.amount - a.amount;
        return a.amount - b.amount;
      });
  }, [transactions, search, typeFilter, catFilter, dateFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Group paged transactions by date
  const grouped = useMemo(() => {
    const map = new Map<string, typeof paged>();
    for (const t of paged) {
      const arr = map.get(t.transaction_date) || [];
      arr.push(t);
      map.set(t.transaction_date, arr);
    }
    return Array.from(map.entries());
  }, [paged]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteTransaction(deleteId);
    setDeleteId(null);
    addToast('Transaction deleted.', 'info');
  };

  const handleCreateRecurring = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(recAmount);
    if (!recTitle.trim() || !amt || amt <= 0) return;
    await addRecurring({
      title: recTitle.trim(),
      type: recType,
      amount: amt,
      category: recCat,
      frequency: recFreq,
      start_date: recStart,
      next_occurrence: recStart,
      payment_method: 'UPI',
      description: `Recurring ${recFreq}`,
      status: 'active',
    });
    setRecTitle('');
    setRecAmount('');
    setShowRecForm(false);
    addToast('Recurring transaction scheduled.');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-sm text-[#737373]">{filtered.length} record(s) found</p>
        </div>
        <div className="flex gap-2">
          <Link to="/categories"><Button variant="outline" size="sm">Categories</Button></Link>
          <Link to="/transactions/new"><Button size="sm"><Plus size={16} /> Add transaction</Button></Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[#EAEAEA] dark:border-[#262626]">
        <button
          onClick={() => setTab('all')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'all' ? 'border-[#111111] text-[#111111] dark:border-white dark:text-white' : 'border-transparent text-[#737373]'
          }`}
        >
          All Transactions
        </button>
        <button
          onClick={() => setTab('recurring')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            tab === 'recurring' ? 'border-[#111111] text-[#111111] dark:border-white dark:text-white' : 'border-transparent text-[#737373]'
          }`}
        >
          <Repeat size={15} /> Recurring ({recurringTransactions.length})
        </button>
      </div>

      {tab === 'all' ? (
        <>
          <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 dark:bg-[#111111] dark:border-[#262626]">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search..."
                className="w-full rounded-xl border border-[#EAEAEA] bg-white pl-9 pr-3 py-2 text-sm focus:border-[#111111] focus:outline-none dark:bg-[#171717] dark:border-[#262626]"
              />
            </div>
            <Select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value as 'all' | TransactionType); setPage(1); }}>
              <option value="all">All types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </Select>
            <Select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}>
              <option value="all">All categories</option>
              {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} />
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="amt_desc">Highest amount</option>
              <option value="amt_asc">Lowest amount</option>
            </Select>
          </div>

          {grouped.length === 0 ? (
            <EmptyState
              title="No transactions match your filters"
              description="Clear filters or add a new income or expense entry."
              action={<Link to="/transactions/new"><Button>Add transaction</Button></Link>}
            />
          ) : (
            <div className="flex flex-col gap-5">
              {grouped.map(([dateKey, items]) => (
                <div key={dateKey} className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-[#737373] px-1">{formatDateDisplay(dateKey, dateFmt)}</p>
                  {items.map((t) => {
                    const isIncome = t.type === 'income';
                    return (
                      <BubbleCard key={t.id} id={`tx-${t.id}`} className="p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <Link to={`/transactions/${t.id}`} className="flex items-center gap-3 min-w-0 flex-1">
                            <CategoryIcon category={t.category} />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate">{t.title}</p>
                              <p className="text-xs text-[#737373]">
                                {t.category} · {t.payment_method} {t.receipt_url ? '· Receipt' : ''}
                              </p>
                            </div>
                          </Link>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-sm font-bold tabular-nums ${isIncome ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                              {isIncome ? '+' : '-'}{formatINR(t.amount)}
                            </span>
                            <Link to={`/transactions/${t.id}/edit`} className="p-1.5 rounded-lg hover:bg-[#F7F7F7] dark:hover:bg-[#171717] text-[#737373]">
                              <Pencil size={15} />
                            </Link>
                            <button onClick={() => setDeleteId(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-[#DC2626]">
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </BubbleCard>
                    );
                  })}
                </div>
              ))}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                  <span className="text-xs text-[#737373]">Page {page} of {totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={() => setShowRecForm((s) => !s)}>
              <Plus size={16} /> {showRecForm ? 'Close form' : 'New recurring'}
            </Button>
          </div>

          {showRecForm && (
            <form onSubmit={handleCreateRecurring} className="rounded-2xl border border-[#EAEAEA] bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 dark:bg-[#111111] dark:border-[#262626]">
              <Input label="Title" value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder="Hostel Rent" required />
              <Input label="Amount (₹)" type="number" min="1" value={recAmount} onChange={(e) => setRecAmount(e.target.value)} required />
              <Select label="Type" value={recType} onChange={(e) => setRecType(e.target.value as TransactionType)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Select>
              <Select label="Category" value={recCat} onChange={(e) => setRecCat(e.target.value)}>
                {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Select label="Frequency" value={recFreq} onChange={(e) => setRecFreq(e.target.value as RecurringFrequency)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </Select>
              <Input label="Start date" type="date" value={recStart} onChange={(e) => setRecStart(e.target.value)} required />
              <div className="sm:col-span-3 flex justify-end">
                <Button type="submit" size="sm">Schedule recurring</Button>
              </div>
            </form>
          )}

          {recurringTransactions.length === 0 ? (
            <EmptyState title="No recurring transactions" description="Automate regular allowance, hostel rent, or bus passes." />
          ) : (
            <div className="flex flex-col gap-2.5">
              {recurringTransactions.map((r) => (
                <BubbleCard key={r.id} id={`rec-${r.id}`} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold">{r.title}</p>
                      <Badge variant={r.status === 'active' ? 'success' : r.status === 'paused' ? 'warning' : 'danger'}>
                        {r.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#737373] mt-0.5 capitalize">
                      {r.frequency} · {r.category} · Next: {formatDateDisplay(r.next_occurrence, dateFmt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tabular-nums mr-2">{formatINR(r.amount)}</span>
                    {r.status === 'active' && (
                      <Button variant="outline" size="sm" onClick={() => updateRecurring(r.id, { status: 'paused' })}>
                        <Pause size={13} /> Pause
                      </Button>
                    )}
                    {r.status === 'paused' && (
                      <Button variant="outline" size="sm" onClick={() => updateRecurring(r.id, { status: 'active' })}>
                        <Play size={13} /> Resume
                      </Button>
                    )}
                    {r.status !== 'cancelled' && (
                      <Button variant="outline" size="sm" onClick={() => updateRecurring(r.id, { status: 'cancelled' })}>
                        <XCircle size={13} /> Cancel
                      </Button>
                    )}
                    <button onClick={() => deleteRecurring(r.id)} className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded-lg">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </BubbleCard>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete transaction?"
        description="This will remove the transaction and automatically recalculate all totals."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

/* Transaction Details */
export function TransactionDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions, deleteTransaction, user, addToast } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tx = transactions.find((t) => t.id === id);
  if (!tx) {
    return (
      <EmptyState
        title="Transaction not found"
        description="It may have been deleted."
        action={<Link to="/transactions"><Button>Back to transactions</Button></Link>}
      />
    );
  }

  const isIncome = tx.type === 'income';
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const handleDelete = async () => {
    await deleteTransaction(tx.id);
    addToast('Transaction deleted.', 'info');
    navigate('/transactions');
  };

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}><ArrowLeft size={16} /> Back</Button>
        <div className="flex gap-2">
          <Link to={`/transactions/${tx.id}/edit`}><Button variant="outline" size="sm"><Pencil size={14} /> Edit</Button></Link>
          <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}><Trash2 size={14} /> Delete</Button>
        </div>
      </div>

      <BubbleCard id={`detail-${tx.id}`} className="p-6 flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <CategoryIcon category={tx.category} size="lg" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#737373]">{tx.type}</p>
            <h1 className="text-2xl font-bold">{tx.title}</h1>
          </div>
        </div>

        <div className="py-4 border-y border-[#EAEAEA] dark:border-[#262626]">
          <p className={`text-4xl font-bold tabular-nums ${isIncome ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
            {isIncome ? '+' : '-'}{formatINR(tx.amount)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2.5">
            <Tag size={16} className="text-[#737373]" />
            <div><p className="text-xs text-[#737373]">Category</p><p className="font-semibold">{tx.category}</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <CreditCard size={16} className="text-[#737373]" />
            <div><p className="text-xs text-[#737373]">Payment method</p><p className="font-semibold">{tx.payment_method}</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar size={16} className="text-[#737373]" />
            <div><p className="text-xs text-[#737373]">Date</p><p className="font-semibold">{formatDateDisplay(tx.transaction_date, dateFmt)}</p></div>
          </div>
          <div>
            <p className="text-xs text-[#737373]">Reference ID</p>
            <p className="font-mono text-xs">{tx.id.slice(0, 12)}</p>
          </div>
        </div>

        {(tx.notes || tx.description) && (
          <div>
            <p className="text-xs text-[#737373] mb-1">Notes</p>
            <p className="text-sm">{tx.notes || tx.description}</p>
          </div>
        )}

        {tx.receipt_url && (
          <div>
            <p className="text-xs text-[#737373] mb-2">Receipt Attachment</p>
            <a href={tx.receipt_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline mb-2">
              View / Download Receipt <ExternalLink size={13} />
            </a>
            <img src={tx.receipt_url} alt="Receipt" className="max-h-56 rounded-xl border border-[#EAEAEA] object-contain" />
          </div>
        )}
      </BubbleCard>

      <ConfirmModal
        open={confirmOpen}
        title="Delete transaction?"
        description="This action cannot be undone and will update all totals automatically."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

/* Edit Transaction */
export function EditTransactionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions, updateTransaction, customCategories, addToast } = useApp();
  const existing = transactions.find((t) => t.id === id);

  const [title, setTitle] = useState(existing?.title || '');
  const [type, setType] = useState<TransactionType>(existing?.type || 'expense');
  const [amount, setAmount] = useState(String(existing?.amount || ''));
  const [category, setCategory] = useState<Category>(existing?.category || 'Food');
  const [date, setDate] = useState(existing?.transaction_date || todayISO());
  const [method, setMethod] = useState<PaymentMethod>(existing?.payment_method || 'UPI');
  const [notes, setNotes] = useState(existing?.notes || existing?.description || '');
  const [error, setError] = useState('');

  if (!existing) {
    return (
      <EmptyState
        title="Transaction not found"
        description="Could not locate this transaction."
        action={<Link to="/transactions"><Button>Back to transactions</Button></Link>}
      />
    );
  }

  const customForType = customCategories.filter((c) => c.type === type).map((c) => c.name);
  const categories = [...(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES), ...customForType];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) {
      setError('Please enter a valid title and positive amount.');
      return;
    }
    await updateTransaction(existing.id, {
      title: title.trim(),
      type,
      amount: num,
      category,
      transaction_date: date,
      payment_method: method,
      description: title.trim(),
      notes: notes.trim(),
    });
    addToast('Transaction updated.');
    navigate('/transactions');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <h1 className="text-2xl font-bold">Edit transaction</h1>
      </div>
      <div className="rounded-2xl border border-[#EAEAEA] bg-white p-6 dark:bg-[#111111] dark:border-[#262626]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <div className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-[#DC2626]">{error}</div>}
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>
          <Input label="Description / Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Amount (₹)" type="number" step="0.01" min="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </Select>
          </div>
          <Textarea label="Notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex justify-end gap-3 mt-2">
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
