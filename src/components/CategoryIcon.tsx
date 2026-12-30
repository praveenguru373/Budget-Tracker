import {
  Utensils,
  Bus,
  ShoppingBag,
  GraduationCap,
  Film,
  Home,
  HeartPulse,
  Sparkles,
  ReceiptText,
  MoreHorizontal,
  Wallet,
  Users,
  Briefcase,
  Award,
  Laptop,
  Gift,
  Tag,
} from 'lucide-react';
import { getCategoryMeta } from '@/lib/constants';
import { cn } from '@/lib/utils';

const ICON_MAP = {
  Food: Utensils,
  Transportation: Bus,
  Travel: Bus,
  Education: GraduationCap,
  Shopping: ShoppingBag,
  Entertainment: Film,
  Accommodation: Home,
  Healthcare: HeartPulse,
  'Personal care': Sparkles,
  Bills: ReceiptText,
  'Pocket money': Wallet,
  'Family allowance': Users,
  'Part-time job': Briefcase,
  Scholarship: Award,
  Freelancing: Laptop,
  Gift: Gift,
  Allowance: Wallet,
  Other: MoreHorizontal,
};

export function CategoryIcon({
  category,
  size = 'md',
  className,
}: {
  category: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const Icon = ICON_MAP[category as keyof typeof ICON_MAP] ?? Tag;
  const meta = getCategoryMeta(category);
  const box = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 20 : 17;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg border border-[#EAEAEA] dark:border-neutral-800',
        box,
        meta.bgClass,
        meta.textClass,
        className
      )}
    >
      <Icon size={iconSize} />
    </span>
  );
}
