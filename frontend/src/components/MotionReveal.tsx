import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface MotionSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
}

export function MotionReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: MotionSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initialByDirection =
    direction === 'left'
      ? { opacity: 0, x: -28, y: 0, scale: 0.985 }
      : direction === 'right'
        ? { opacity: 0, x: 28, y: 0, scale: 0.985 }
        : direction === 'down'
          ? { opacity: 0, x: 0, y: -20, scale: 0.985 }
          : direction === 'scale'
            ? { opacity: 0, x: 0, y: 12, scale: 0.94 }
            : { opacity: 0, x: 0, y: 22, scale: 0.985 };

  return (
    <motion.div
      initial={initialByDirection}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked perspective, scale, and fade wrapper that animates smoothly
 * in both scroll directions as sections enter and exit the viewport.
 */
export function ScrollDepthBand({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.14, 0.84, 1], [0.58, 1, 1, 0.48]);
  const scale = useTransform(scrollYProgress, [0, 0.14, 0.84, 1], [0.97, 1, 1, 0.955]);
  const y = useTransform(scrollYProgress, [0, 0.14, 0.84, 1], [24, 0, 0, -24]);
  const rotateX = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [1.4, 0, 0, -1.4]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1200px' }}>
      <motion.div
        ref={ref}
        style={{ opacity, scale, y, rotateX }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked parallax frame for standalone photography that applies subtle
 * depth motion and controlled exit blur as images leave the viewport, while
 * leaving typography untouched and sharp.
 */
export function ImageParallaxFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [14, -14]);
  const scale = useTransform(scrollYProgress, [0, 0.2, 0.85, 1], [1.04, 1, 1, 0.99]);
  const filter = useTransform(scrollYProgress, [0, 0.92, 1], ['blur(0px)', 'blur(0px)', 'blur(1.5px)']);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, scale, filter }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

export function ImageReveal({
  children,
  className = '',
  delay = 0,
}: MotionSectionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 1.03 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
