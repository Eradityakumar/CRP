import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface PageHeroBandProps {
  indexCode: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  theme?: 'light' | 'dark';
  rightSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  topBreadcrumb?: React.ReactNode;
}

/**
 * Shared subpage hero frame in the Futuristic Sapphire identity.
 * Includes top clearance (`pt-28`) for the fixed floating glass header.
 */
export function PageHeroBand({
  indexCode,
  eyebrow,
  title,
  description,
  theme = 'dark',
  rightSlot,
  bottomSlot,
  topBreadcrumb,
}: PageHeroBandProps) {
  const prefersReduced = useReducedMotion();
  const dark = theme === 'dark';

  return (
    <section
      className={`relative overflow-hidden border-b pt-28 pb-16 ${
        dark
          ? 'border-platinum/15 bg-sapphire-aurora text-ice'
          : 'border-ice-border bg-ivory-sage-gradient text-midnight'
      }`}
    >
      {dark && <div className="crpf-grain-texture pointer-events-none absolute inset-0" aria-hidden="true" />}
      <div
        className={`${dark ? 'bg-cyber-grid-dark opacity-70' : 'bg-cyber-grid-light opacity-75'} crpf-blueprint-drift pointer-events-none absolute inset-0`}
        aria-hidden="true"
      />
      <div
        className={`crpf-ambient-glow pointer-events-none absolute -right-24 -top-12 h-80 w-80 rounded-full blur-[100px] ${
          dark ? 'bg-electric/25' : 'bg-electric/15'
        }`}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Metadata & Breadcrumb Bar */}
        <div
          className={`mb-8 flex flex-wrap items-center justify-between gap-3 border-b pb-4 text-[11px] font-bold uppercase tracking-[0.2em] ${
            dark ? 'border-platinum/15' : 'border-ice-border'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className={dark ? 'text-electric-glow' : 'text-electric-dark'}>{indexCode}</span>
            <span className={dark ? 'text-platinum/35' : 'text-platinum'} aria-hidden="true">/</span>
            <span className={dark ? 'text-platinum' : 'text-sapphire'}>{eyebrow}</span>
          </div>
          {topBreadcrumb && <div>{topBreadcrumb}</div>}
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={rightSlot ? 'lg:col-span-7' : 'lg:col-span-10'}
          >
            <h1
              className={`font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[56px] ${
                dark ? 'text-ice' : 'text-midnight'
              }`}
            >
              {title}
            </h1>
            {description && (
              <p
                className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-[17px] ${
                  dark ? 'text-platinum/90' : 'text-ink-muted'
                }`}
              >
                {description}
              </p>
            )}
          </motion.div>

          {rightSlot && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              {rightSlot}
            </motion.div>
          )}
        </div>

        {bottomSlot && (
          <div className={`mt-10 border-t pt-6 ${dark ? 'border-platinum/15' : 'border-ice-border'}`}>
            {bottomSlot}
          </div>
        )}
      </div>
    </section>
  );
}
