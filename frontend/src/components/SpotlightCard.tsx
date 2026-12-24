import React, { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  iridescent?: boolean;
  variant?: 'light' | 'glass-light' | 'glass-dark' | 'sage';
  as?: 'article' | 'div';
  'data-cursor'?: string;
}

export function SpotlightCard({
  children,
  className = '',
  tilt = false,
  iridescent = true,
  variant = 'light',
  as = 'article',
  'data-cursor': dataCursor,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const surfaceClass =
    variant === 'glass-dark'
      ? 'border border-platinum/20 bg-amethyst-card/75 backdrop-blur-xl shadow-editorial-lg'
      : variant === 'glass-light'
        ? 'border border-ice-border bg-white/90 backdrop-blur-xl shadow-editorial'
        : variant === 'sage'
          ? 'border border-ice-border bg-ice-alt/80 backdrop-blur-sm shadow-editorial'
          : 'border border-ice-border bg-white shadow-editorial';

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    el.style.setProperty('--spot-opacity', '1');

    if (tilt) {
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      const rotateY = px * 6;
      const rotateX = -py * 6;
      el.style.transform = `perspective(960px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    } else {
      el.style.transform = 'translateY(-4px)';
    }
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--spot-opacity', '0');
    el.style.transform = '';
  };

  const Tag = as;

  return (
    <Tag
      ref={cardRef as React.RefObject<HTMLDivElement>}
      data-cursor={dataCursor}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`crpf-spotlight-card ${iridescent ? 'crpf-iridescent-card' : ''} rounded-2xl ${surfaceClass} hover:shadow-electric-glow/40 ${className}`}
    >
      <div className="crpf-spotlight-glow" aria-hidden="true" />
      <div className="relative z-[3] flex h-full flex-col">{children}</div>
    </Tag>
  );
}
