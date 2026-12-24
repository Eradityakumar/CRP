import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface SectionHeaderProps {
  indexCode?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  layout?: 'stacked' | 'split';
  actionSlot?: React.ReactNode;
  theme?: 'light' | 'dark';
}

export function SectionHeader({
  indexCode,
  eyebrow,
  title,
  subtitle,
  align = 'left',
  layout = 'stacked',
  actionSlot,
  theme = 'light',
}: SectionHeaderProps) {
  const centered = align === 'center' && layout !== 'split';
  const dark = theme === 'dark';
  const prefersReduced = useReducedMotion();

  const headerInner =
    layout === 'split' ? (
      <div
        className={`grid items-end gap-6 border-b pb-8 lg:grid-cols-12 ${
          dark ? 'border-platinum/15' : 'border-ice-border'
        }`}
      >
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2.5 font-display text-[11px] font-bold uppercase tracking-[0.2em]">
            {indexCode && (
              <>
                <span className={dark ? 'text-electric-glow' : 'text-electric-dark'}>{indexCode}</span>
                <span className={dark ? 'text-platinum/35' : 'text-platinum'} aria-hidden="true">/</span>
              </>
            )}
            <span className={dark ? 'text-platinum' : 'text-sapphire'}>{eyebrow}</span>
          </div>
          <h2
            className={`mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px] sm:leading-[1.08] ${
              dark ? 'text-ice' : 'text-midnight'
            }`}
          >
            {title}
          </h2>
        </div>
        <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right">
          {subtitle && (
            <p className={`text-sm leading-relaxed sm:text-base ${dark ? 'text-platinum/85' : 'text-ink-muted'}`}>
              {subtitle}
            </p>
          )}
          {actionSlot}
        </div>
      </div>
    ) : (
      <div className={centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
        <div
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] backdrop-blur-sm ${
            dark
              ? 'border-electric/45 bg-electric/15 text-electric-glow'
              : 'border-electric/30 bg-sapphire/5 text-electric-dark'
          }`}
        >
          {indexCode && <span className="opacity-80">{indexCode} ·</span>}
          <span>{eyebrow}</span>
        </div>
        <h2
          className={`mt-3 font-display text-3xl font-bold tracking-tight sm:text-[42px] sm:leading-[1.1] ${
            dark ? 'text-ice' : 'text-midnight'
          }`}
        >
          {title}
        </h2>
        <div
          className={`mt-4 h-[2px] w-16 rounded-full bg-gradient-to-r from-electric to-platinum ${
            centered ? 'mx-auto' : ''
          }`}
          aria-hidden="true"
        />
        {subtitle && (
          <p className={`mt-4 text-base leading-relaxed ${dark ? 'text-platinum/85' : 'text-ink-muted'}`}>
            {subtitle}
          </p>
        )}
        {actionSlot && <div className="mt-5">{actionSlot}</div>}
      </div>
    );

  if (prefersReduced) return headerInner;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {headerInner}
    </motion.div>
  );
}
