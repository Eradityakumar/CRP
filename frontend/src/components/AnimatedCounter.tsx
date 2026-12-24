import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface AnimatedCounterProps {
  value: string;
}

export function AnimatedCounter({ value }: AnimatedCounterProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  const match = value.trim().match(/^([^0-9]*)(\d+)([^0-9]*)$/);
  const isPureNumeric = Boolean(match);
  const prefix = match?.[1] || '';
  const targetNum = match ? Number(match[2]) : 0;
  const suffix = match?.[3] || '';

  const [displayNum, setDisplayNum] = useState(prefersReduced || !isPureNumeric ? targetNum : 0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!isPureNumeric || prefersReduced) {
      setDisplayNum(targetNum);
      return;
    }
    const el = ref.current;
    if (!el || hasAnimatedRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimatedRef.current) return;
        hasAnimatedRef.current = true;
        const durationMs = targetNum > 100 ? 1100 : 750;
        const start = performance.now();
        const startVal = targetNum >= 1900 ? targetNum - 26 : 0;

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(startVal + (targetNum - startVal) * eased);
          setDisplayNum(current);
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPureNumeric, prefersReduced, targetNum]);

  if (!isPureNumeric) {
    return <span>{value}</span>;
  }

  return (
    <span ref={ref}>
      {prefix}
      {displayNum}
      {suffix}
    </span>
  );
}
