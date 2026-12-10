'use client';

import { m, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  /** Animation entry delay in seconds. */
  delay?: number;
  /** Slide direction of the entry animation. */
  direction?: Direction;
  /** Animation duration in seconds. */
  duration?: number;
  /**
   * Distance (px) the element travels on entry.
   * Defaults: 32px for up/down, 24px for left/right.
   */
  distance?: number;
  /** Additional className applied to the wrapper div. */
  className?: string;
  /** When true, wraps in a flex container suitable for stagger children. */
  stagger?: boolean;
}

const EASE = [0.16, 1, 0.3, 1] as const; // expo-out — snappy but natural

function getInitial(direction: Direction, distance: number) {
  const map: Record<Direction, { x: number; y: number }> = {
    up:    { y: distance, x: 0 },
    down:  { y: -distance, x: 0 },
    left:  { y: 0, x: distance },
    right: { y: 0, x: -distance },
    none:  { y: 0, x: 0 },
  };
  return map[direction];
}

export default function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  duration = 0.6,
  distance,
  className,
}: ScrollRevealProps) {
  const dist = distance ?? (direction === 'up' || direction === 'down' ? 32 : 24);
  const { x, y } = getInitial(direction, dist);
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y, x }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={reduceMotion ? { duration: 0 } : { duration, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}

/* ────────────────────────────────────────
   StaggerContainer — parent that staggers
   children with Framer Motion variants.
──────────────────────────────────────── */
interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  /** Base delay before the first child animates. */
  delay?: number;
  /** Stagger interval between children in seconds. */
  staggerDelay?: number;
}

const containerVariants = (delay: number, staggerDelay: number) => ({
  hidden: {},
  visible: {
    transition: {
      delayChildren: delay,
      staggerChildren: staggerDelay,
    },
  },
});

const childVariants = {
  hidden:  { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function StaggerContainer({
  children,
  className,
  delay = 0,
  staggerDelay = 0.1,
}: StaggerContainerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      className={className}
      variants={reduceMotion ? undefined : containerVariants(delay, staggerDelay)}
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'visible'}
      viewport={{ once: true, margin: '-60px' }}
    >
      {children}
    </m.div>
  );
}

export function StaggerChild({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      className={className}
      variants={reduceMotion ? undefined : childVariants}
      initial={reduceMotion ? false : undefined}
    >
      {children}
    </m.div>
  );
}
