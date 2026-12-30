import React from 'react';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useApp } from '@/context/AppContext';

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#111111] text-white hover:bg-[#262626] dark:bg-white dark:text-[#111111] dark:hover:bg-neutral-200',
    secondary: 'bg-[#F7F7F7] text-[#111111] hover:bg-[#EAEAEA] dark:bg-[#262626] dark:text-white',
    outline: 'border border-[#EAEAEA] bg-white text-[#111111] hover:bg-[#F7F7F7] dark:bg-[#111111] dark:border-[#262626] dark:text-white dark:hover:bg-[#171717]',
    danger: 'bg-[#DC2626] text-white hover:bg-red-700',
    ghost: 'text-[#737373] hover:bg-[#F7F7F7] hover:text-[#111111] dark:text-neutral-400 dark:hover:bg-[#171717] dark:hover:text-white',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-5 py-3 text-sm rounded-xl',
  };
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  variant = 'default',
  className,
  children,
}: {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
  children: React.ReactNode;
}) {
  const styles = {
    default: 'bg-[#F7F7F7] text-[#737373] border border-[#EAEAEA] dark:bg-[#171717] dark:text-neutral-300 dark:border-[#262626]',
    success: 'bg-green-50 text-[#16A34A] border border-green-200 dark:bg-green-950/40 dark:border-green-900',
    warning: 'bg-amber-50 text-[#B45309] border border-amber-200 dark:bg-amber-950/40 dark:border-amber-900',
    danger: 'bg-red-50 text-[#DC2626] border border-red-200 dark:bg-red-950/40 dark:border-red-900',
    info: 'bg-blue-50 text-[#2563EB] border border-blue-200 dark:bg-blue-950/40 dark:border-blue-900',
  };
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', styles[variant], className)}>
      {children}
    </span>
  );
}

export function Input({
  label,
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold text-[#111111] dark:text-neutral-200">{label}</label>}
      <input
        className={cn(
          'w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#737373]/70 focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/10 transition-all dark:bg-[#171717] dark:border-[#262626] dark:text-white dark:focus:border-white',
          error && 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/15',
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-[#DC2626]">{error}</span>}
    </div>
  );
}

export function Select({
  label,
  error,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold text-[#111111] dark:text-neutral-200">{label}</label>}
      <select
        className={cn(
          'w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/10 dark:bg-[#171717] dark:border-[#262626] dark:text-white',
          error && 'border-[#DC2626]',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <span className="text-xs text-[#DC2626]">{error}</span>}
    </div>
  );
}

export function Textarea({
  label,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-semibold text-[#111111] dark:text-neutral-200">{label}</label>}
      <textarea
        className={cn(
          'w-full rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#737373]/70 focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/10 dark:bg-[#171717] dark:border-[#262626] dark:text-white',
          className
        )}
        {...props}
      />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-xl bg-[#EAEAEA] dark:bg-[#262626]', className)} />;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EAEAEA] bg-[#F7F7F7]/50 p-10 text-center dark:bg-[#111111] dark:border-[#262626]"
    >
      <p className="text-base font-semibold text-[#111111] dark:text-white">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-[#737373] dark:text-neutral-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </motion.div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-2xl dark:bg-[#111111] dark:border-[#262626]"
          >
            <h3 className="text-lg font-bold text-[#111111] dark:text-white">{title}</h3>
            <p className="mt-2 text-sm text-[#737373] dark:text-neutral-400">{description}</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button variant="outline" onClick={onCancel}>Cancel</Button>
              <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 lg:bottom-6">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : t.type === 'warning' ? AlertTriangle : Info;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="flex items-center gap-2.5 rounded-xl border border-[#262626] bg-[#111111] px-4 py-3 text-sm text-white shadow-xl"
            >
              <Icon size={16} className={t.type === 'success' ? 'text-[#16A34A]' : t.type === 'error' ? 'text-[#DC2626]' : t.type === 'warning' ? 'text-[#F59E0B]' : 'text-[#2563EB]'} />
              <span className="flex-1">{t.message}</span>
              <button onClick={() => dismissToast(t.id)} className="opacity-70 hover:opacity-100">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
