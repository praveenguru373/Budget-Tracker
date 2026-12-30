import { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import type { CurrencyCode } from '@/types';

export function AnimatedCounter({
  value,
  currency = 'INR',
  suffix = '',
  className = '',
}: {
  value: number;
  currency?: CurrencyCode;
  suffix?: string;
  className?: string;
}) {
  const prevRef = useRef<number>(value);
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    const controls = animate(prevRef.current, value, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    prevRef.current = value;
    return () => controls.stop();
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {formatCurrency(display, currency)}
      {suffix}
    </span>
  );
}
