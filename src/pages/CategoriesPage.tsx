import React, { useState } from 'react';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { BubbleCard } from '@/components/BubbleCard';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Badge, Button, Input, Select } from '@/components/ui/Primitives';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';
import type { TransactionType } from '@/types';

export function CategoriesPage() {
  const { customCategories, addCustomCategory, deleteCustomCategory, addToast } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [colour, setColour] = useState('#111111');
  const [error, setError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Enter a category name.');
      return;
    }
    await addCustomCategory({
      name: name.trim(),
      type,
      icon: 'tag',
      colour,
    });
    setName('');
    addToast(`Category "${name.trim()}" created.`);
  };

  const handleDelete = async (id: string) => {
    const res = await deleteCustomCategory(id);
    if (!res.ok) {
      addToast(res.error || 'Could not delete category.', 'error');
    } else {
      addToast('Custom category deleted.', 'info');
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</Button>
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-sm text-[#737373]">Default student categories plus your custom categories.</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="rounded-2xl border border-[#EAEAEA] bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end dark:bg-[#111111] dark:border-[#262626]">
        {error && <p className="sm:col-span-4 text-xs text-[#DC2626]">{error}</p>}
        <Input label="Custom category name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Hostel Mess" required />
        <Select label="Type" value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </Select>
        <Input label="Accent colour" type="color" value={colour} onChange={(e) => setColour(e.target.value)} className="h-[42px] p-1" />
        <Button type="submit"><Plus size={16} /> Add category</Button>
      </form>

      {customCategories.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="text-base font-bold">Your custom categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {customCategories.map((c) => (
              <BubbleCard key={c.id} id={`cat-cust-${c.id}`} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.colour }} />
                  <div>
                    <p className="text-sm font-semibold">{c.name}</p>
                    <p className="text-[11px] text-[#737373] capitalize">{c.type}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(c.id)} className="p-1.5 text-[#DC2626] hover:bg-red-50 rounded-lg">
                  <Trash2 size={15} />
                </button>
              </BubbleCard>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-base font-bold">Default Expense Categories</h2>
          {EXPENSE_CATEGORIES.map((c) => (
            <div key={c} className="rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 flex items-center justify-between dark:bg-[#111111] dark:border-[#262626]">
              <div className="flex items-center gap-3">
                <CategoryIcon category={c} size="sm" />
                <span className="text-sm font-medium">{c}</span>
              </div>
              <Badge>Expense</Badge>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5">
          <h2 className="text-base font-bold">Default Income Categories</h2>
          {INCOME_CATEGORIES.map((c) => (
            <div key={c} className="rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 flex items-center justify-between dark:bg-[#111111] dark:border-[#262626]">
              <div className="flex items-center gap-3">
                <CategoryIcon category={c} size="sm" />
                <span className="text-sm font-medium">{c}</span>
              </div>
              <Badge variant="success">Income</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
