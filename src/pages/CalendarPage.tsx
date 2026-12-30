import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { Badge, Button } from '@/components/ui/Primitives';
import { formatDateDisplay, formatINR, todayISO } from '@/lib/utils';

interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  amount: number;
  kind: 'income' | 'expense' | 'subscription' | 'recurring' | 'savings';
}

export function CalendarPage() {
  const { transactions, subscriptions, recurringTransactions, contributions, user } = useApp();
  const [view, setView] = useState<'monthly' | 'weekly'>('monthly');
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const dateFmt = user?.date_format || 'DD/MM/YYYY';

  const events = useMemo(() => {
    const list: CalendarEvent[] = [];
    for (const t of transactions) {
      list.push({
        id: `tx-${t.id}`,
        date: t.transaction_date,
        title: t.title,
        amount: t.amount,
        kind: t.type === 'income' ? 'income' : 'expense',
      });
    }
    for (const s of subscriptions) {
      if (s.status === 'active') {
        list.push({
          id: `sub-${s.id}`,
          date: s.next_billing_date,
          title: `${s.name} (Renewal)`,
          amount: s.amount,
          kind: 'subscription',
        });
      }
    }
    for (const r of recurringTransactions) {
      if (r.status === 'active') {
        list.push({
          id: `rec-${r.id}`,
          date: r.next_occurrence,
          title: `${r.title} (Recurring)`,
          amount: r.amount,
          kind: 'recurring',
        });
      }
    }
    for (const c of contributions) {
      list.push({
        id: `sc-${c.id}`,
        date: c.contribution_date,
        title: c.note || 'Savings contribution',
        amount: c.amount,
        kind: 'savings',
      });
    }
    return list;
  }, [transactions, subscriptions, recurringTransactions, contributions]);

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const firstDayOffset = (new Date(cursor.year, cursor.month, 1).getDay() + 6) % 7; // Mon=0

  const monthCells = useMemo(() => {
    const cells: (string | null)[] = Array(firstDayOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return cells;
  }, [cursor, daysInMonth, firstDayOffset]);

  const weekCells = useMemo(() => {
    const sel = new Date(selectedDate + 'T00:00:00');
    const offset = (sel.getDay() + 6) % 7;
    const mon = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate() - offset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
  }, [selectedDate]);

  const displayedCells = view === 'monthly' ? monthCells : weekCells;
  const selectedEvents = events.filter((e) => e.date === selectedDate);

  const shiftMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  const dotColor = (kind: CalendarEvent['kind']) => {
    if (kind === 'income') return 'bg-[#16A34A]';
    if (kind === 'expense') return 'bg-[#DC2626]';
    if (kind === 'subscription') return 'bg-[#2563EB]';
    if (kind === 'savings') return 'bg-[#F59E0B]';
    return 'bg-[#111111]';
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Financial Calendar</h1>
          <p className="text-sm text-[#737373]">View transactions, subscription renewals, and savings events by date.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-[#F7F7F7] p-1 dark:bg-[#171717]">
            {(['monthly', 'weekly'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize ${
                  view === v ? 'bg-white text-[#111111] shadow-sm dark:bg-[#262626] dark:text-white' : 'text-[#737373]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => shiftMonth(-1)}><ChevronLeft size={16} /></Button>
          <span className="text-sm font-semibold min-w-[120px] text-center">{monthLabel}</span>
          <Button variant="outline" size="sm" onClick={() => shiftMonth(1)}><ChevronRight size={16} /></Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-[#737373]">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" /> Income</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" /> Expense</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" /> Subscription</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" /> Savings</span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#111111]" /> Recurring</span>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-3.5 dark:bg-[#111111] dark:border-[#262626]">
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-[#737373] pb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {displayedCells.map((iso, i) => {
              if (!iso) return <div key={i} className="h-16" />;
              const dayEvents = events.filter((e) => e.date === iso);
              const isSelected = iso === selectedDate;
              return (
                <button
                  key={iso}
                  onClick={() => setSelectedDate(iso)}
                  className={`h-16 rounded-xl border p-1.5 flex flex-col items-start justify-between text-left transition-colors ${
                    isSelected
                      ? 'border-[#111111] bg-[#F7F7F7] dark:border-white dark:bg-[#171717]'
                      : 'border-[#EAEAEA]/60 hover:bg-[#F7F7F7]/60 dark:border-[#262626]'
                  }`}
                >
                  <span className="text-xs font-semibold tabular-nums">{Number(iso.slice(8, 10))}</span>
                  <div className="flex flex-wrap gap-1">
                    {dayEvents.slice(0, 4).map((ev) => (
                      <span key={ev.id} className={`w-2 h-2 rounded-full ${dotColor(ev.kind)}`} />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <BubbleCard id="cal-selected" className="flex flex-col gap-3">
          <h2 className="text-base font-bold">{formatDateDisplay(selectedDate, dateFmt)}</h2>
          {selectedEvents.length === 0 ? (
            <p className="text-sm text-[#737373]">No financial events on this date.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {selectedEvents.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between p-3 rounded-xl bg-[#F7F7F7] dark:bg-[#171717] text-xs">
                  <div>
                    <p className="font-semibold">{ev.title}</p>
                    <Badge className="mt-1 capitalize">{ev.kind}</Badge>
                  </div>
                  <span className={`font-bold tabular-nums ${ev.kind === 'income' || ev.kind === 'savings' ? 'text-[#16A34A]' : 'text-[#111111] dark:text-white'}`}>
                    {formatINR(ev.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </BubbleCard>
      </div>
    </div>
  );
}
