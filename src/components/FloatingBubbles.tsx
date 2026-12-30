import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface BubbleSpec {
  size: number;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  duration: string;
  delay: string;
  opacity: number;
  parallax: number;
}

const BUBBLES: BubbleSpec[] = [
  { size: 420, top: '-120px', left: '-100px', duration: '26s', delay: '0s', opacity: 0.72, parallax: -60 },
  { size: 320, top: '8%', right: '-80px', duration: '22s', delay: '-4s', opacity: 0.68, parallax: -90 },
  { size: 220, top: '42%', left: '14%', duration: '18s', delay: '-7s', opacity: 0.6, parallax: -45 },
  { size: 160, top: '26%', left: '54%', duration: '15s', delay: '-2s', opacity: 0.55, parallax: -110 },
  { size: 380, bottom: '-120px', right: '18%', duration: '24s', delay: '-10s', opacity: 0.7, parallax: 50 },
  { size: 140, bottom: '18%', left: '6%', duration: '14s', delay: '-5s', opacity: 0.62, parallax: 75 },
  { size: 240, bottom: '10%', right: '-40px', duration: '20s', delay: '-12s', opacity: 0.58, parallax: -55 },
];

function ParallaxBubble({ b }: { b: BubbleSpec }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, b.parallax]);

  return (
    <motion.div
      style={{
        position: 'absolute',
        top: b.top,
        bottom: b.bottom,
        left: b.left,
        right: b.right,
        y,
      }}
    >
      <span
        className="pearl-sphere block"
        style={{
          position: 'relative',
          width: `${b.size}px`,
          height: `${b.size}px`,
          opacity: b.opacity,
          animationDuration: b.duration,
          animationDelay: b.delay,
        }}
      />
    </motion.div>
  );
}

export function FloatingBubbles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {BUBBLES.map((b, i) => (
        <ParallaxBubble key={i} b={b} />
      ))}
    </div>
  );
}
