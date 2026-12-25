import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (
      !el ||
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const words = el.querySelectorAll<HTMLElement>('[data-hdr-word]');
    const meta = el.querySelectorAll<HTMLElement>('[data-hdr-meta]');
    const rule = el.querySelectorAll<HTMLElement>('[data-hdr-rule]');

    const ctx = gsap.context(() => {
      const rect = el.getBoundingClientRect();
      const initiallyVisible = rect.top < window.innerHeight * 1.12;

      if (initiallyVisible) {
        gsap.fromTo(
          words,
          { yPercent: 45, opacity: 0.4 },
          { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 100%',
          end: 'top 80%',
          scrub: 0.25,
          invalidateOnRefresh: true,
        },
      });

      if (meta.length) {
        tl.fromTo(meta, { y: 16, opacity: 0.45 }, { y: 0, opacity: 1, stagger: 0.06, ease: 'power2.out' }, 0);
      }
      if (words.length) {
        tl.fromTo(words, { yPercent: 45, opacity: 0.4 }, { yPercent: 0, opacity: 1, stagger: 0.035, ease: 'power3.out' }, 0.04);
      }
      if (rule.length) {
        tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, ease: 'power2.out' }, 0.1);
      }
    }, el);

    return () => ctx.revert();
  }, [title]);

  const maskedTitle = title.split(' ').map((word, idx) => (
    <span key={`${word}-${idx}`} className="mr-[0.26em] inline-block overflow-hidden align-bottom pb-0.5 last:mr-0">
      <span data-hdr-word className="inline-block will-change-transform">
        {word}
      </span>
    </span>
  ));

  const headerInner =
    layout === 'split' ? (
      <div
        className={`grid items-end gap-6 border-b pb-8 lg:grid-cols-12 ${
          dark ? 'border-platinum/15' : 'border-ice-border'
        }`}
      >
        <div className="lg:col-span-7">
          <div data-hdr-meta className="flex items-center gap-2.5 font-display text-[11px] font-bold uppercase tracking-[0.2em]">
            {indexCode && (
              <>
                <span className={dark ? 'text-electric-glow' : 'text-electric-dark'}>{indexCode}</span>
                <span className={dark ? 'text-platinum/35' : 'text-platinum'} aria-hidden="true">/</span>
              </>
            )}
            <span className={dark ? 'text-platinum' : 'text-sapphire'}>{eyebrow}</span>
          </div>
          <h2
            className={`mt-3 font-display text-[clamp(1.65rem,3.6vw,2.625rem)] font-bold leading-[1.08] tracking-tight ${
              dark ? 'text-ice' : 'text-midnight'
            }`}
          >
            {maskedTitle}
          </h2>
        </div>
        <div data-hdr-meta className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end lg:text-right">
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
          data-hdr-meta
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
          className={`mt-3 font-display text-[clamp(1.65rem,3.6vw,2.625rem)] font-bold leading-[1.1] tracking-tight ${
            dark ? 'text-ice' : 'text-midnight'
          }`}
        >
          {maskedTitle}
        </h2>
        <div
          data-hdr-rule
          className={`mt-4 h-[2px] w-16 origin-left rounded-full bg-gradient-to-r from-electric to-platinum ${
            centered ? 'mx-auto' : ''
          }`}
          aria-hidden="true"
        />
        {subtitle && (
          <p data-hdr-meta className={`mt-4 text-base leading-relaxed ${dark ? 'text-platinum/85' : 'text-ink-muted'}`}>
            {subtitle}
          </p>
        )}
        {actionSlot && <div data-hdr-meta className="mt-5">{actionSlot}</div>}
      </div>
    );

  return <div ref={rootRef}>{headerInner}</div>;
}
