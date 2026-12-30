import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

interface BubbleCardProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  onCardClick?: () => void;
}

interface Ripple {
  key: number;
  x: number;
  y: number;
}

export function BubbleCard({ id, children, className, onCardClick }: BubbleCardProps) {
  const { activeBubbleId, setActiveBubbleId } = useApp();
  const [ripple, setRipple] = useState<Ripple | null>(null);
  const isPopped = activeBubbleId === id;

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, label')) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    setRipple({
      key: Date.now(),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    setActiveBubbleId(isPopped ? null : id);
    onCardClick?.();
  };

  return (
    <motion.div
      onClick={handleClick}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.06 }}
      animate={
        isPopped
          ? { scale: 1.025, y: -4, zIndex: 30, opacity: 1 }
          : { scale: 1, y: 0, zIndex: 1, opacity: 1 }
      }
      transition={{
        type: 'spring',
        stiffness: 360,
        damping: 26,
        mass: 0.7,
      }}
      className={cn(
        'clarity-card relative rounded-2xl border bg-white dark:bg-[#111111] p-5',
        isPopped
          ? 'border-[#111111] dark:border-white ring-2 ring-[#111111]/10 shadow-[0_16px_36px_-12px_rgba(17,17,17,0.16)]'
          : 'border-[#EAEAEA] dark:border-[#262626] shadow-[0_1px_3px_rgba(17,17,17,0.03)]',
        className
      )}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <AnimatePresence>
          {ripple && (
            <motion.span
              key={ripple.key}
              initial={{ scale: 0, opacity: 0.35 }}
              animate={{ scale: 10, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: ripple.x, top: ripple.y }}
              className="absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-400/25"
            />
          )}
        </AnimatePresence>
      </span>
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
