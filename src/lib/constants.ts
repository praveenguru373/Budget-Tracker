import type { ExpenseCategory, IncomeCategory, PaymentMethod } from '@/types';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Education',
  'Shopping',
  'Entertainment',
  'Accommodation',
  'Healthcare',
  'Personal care',
  'Bills',
  'Other',
];

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Pocket money',
  'Family allowance',
  'Part-time job',
  'Scholarship',
  'Freelancing',
  'Gift',
  'Other',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Cash',
  'Card',
  'Bank Transfer',
];

export interface CategoryMeta {
  color: string;
  bgClass: string;
  textClass: string;
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  Food: { color: '#111111', bgClass: 'bg-[#F7F7F7]', textClass: 'text-[#111111]' },
  Transportation: { color: '#2563EB', bgClass: 'bg-blue-50', textClass: 'text-blue-700' },
  Education: { color: '#16A34A', bgClass: 'bg-green-50', textClass: 'text-green-700' },
  Shopping: { color: '#4F46E5', bgClass: 'bg-indigo-50', textClass: 'text-indigo-700' },
  Entertainment: { color: '#525252', bgClass: 'bg-neutral-100', textClass: 'text-neutral-700' },
  Accommodation: { color: '#0F172A', bgClass: 'bg-slate-100', textClass: 'text-slate-800' },
  Healthcare: { color: '#DC2626', bgClass: 'bg-red-50', textClass: 'text-red-700' },
  'Personal care': { color: '#737373', bgClass: 'bg-neutral-100', textClass: 'text-neutral-700' },
  Bills: { color: '#404040', bgClass: 'bg-neutral-100', textClass: 'text-neutral-800' },
  'Pocket money': { color: '#16A34A', bgClass: 'bg-green-50', textClass: 'text-green-700' },
  'Family allowance': { color: '#16A34A', bgClass: 'bg-green-50', textClass: 'text-green-700' },
  'Part-time job': { color: '#2563EB', bgClass: 'bg-blue-50', textClass: 'text-blue-700' },
  Scholarship: { color: '#4F46E5', bgClass: 'bg-indigo-50', textClass: 'text-indigo-700' },
  Freelancing: { color: '#111111', bgClass: 'bg-neutral-100', textClass: 'text-neutral-900' },
  Gift: { color: '#16A34A', bgClass: 'bg-green-50', textClass: 'text-green-700' },
  Other: { color: '#737373', bgClass: 'bg-[#F7F7F7]', textClass: 'text-[#737373]' },
};

export function getCategoryMeta(category: string): CategoryMeta {
  return CATEGORY_META[category] ?? CATEGORY_META.Other;
}
