import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CtaButton } from './CtaButton';

gsap.registerPlugin(ScrollTrigger);

export interface ResearchTrackCard {
  id: string;
  slug: string;
  recordType: string;
  categoryLabel: string;
  title: string;
  summary: string;
  meta: string;
  year: number | string;
  image: string;
  isDemo?: boolean;
}

export function ResearchHorizontalTrack({ cards }: { cards: ResearchTrackCard[] }) {
  const triggerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useLayoutEffect(() => {
    const triggerEl = triggerRef.current;
    const trackEl = trackRef.current;
    if (!triggerEl || !trackEl || cards.length <= 1 || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (prefersReduced || !isDesktop) return;

    const ctx = gsap.context(() => {
      const distance = Math.max(0, trackEl.scrollWidth - triggerEl.clientWidth + 96);
      if (distance <= 40) return;

      gsap.to(trackEl, {
        x: -distance,
        ease: 'none',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: () => `+=${Math.min(distance * 1.15, 2200)}`,
          scrub: 0.75,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgress(self.progress);
            trackEl.style.setProperty('--track-p', self.progress.toFixed(4));
          },
        },
      });
    }, triggerRef);

    return () => ctx.revert();
  }, [cards.length]);

  if (!cards.length) return null;

  return (
    <div>
      <section
        ref={triggerRef}
        data-theme="dark"
        className="relative overflow-hidden border-y border-platinum/15 bg-sapphire-aurora py-20 text-ice"
      >
      <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-sapphire/70 px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-electric-glow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>04 / Verified Research &amp; Impact</span>
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice sm:text-5xl">
              Research Outcome <span className="crpf-text-electric-shimmer">Showcase</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <Link
              to="/research"
              className="crpf-link-underline text-sm font-semibold text-platinum hover:text-ice"
            >
              <span>Browse Full Research Portfolio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {/* Horizontal Scroll Progress Indicator */}
            <div className="hidden items-center gap-3 lg:flex" aria-hidden="true">
              <span className="text-[10px] font-bold uppercase tracking-widest text-platinum/75">
                Scroll Progress
              </span>
              <div className="h-1.5 w-40 overflow-hidden rounded-full bg-platinum/20">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9DD8FF] via-[#F0F9FF] to-[#279AF1] transition-[width] duration-75"
                  style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Card Track (Desktop GSAP scrub / Mobile swipe) */}
      <div className="relative mt-12 overflow-x-auto px-4 pb-4 sm:px-6 lg:overflow-visible lg:px-8">
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 lg:w-max lg:snap-none"
        >
          {cards.map((card, idx) => (
            <article
              key={`${card.recordType}-${card.id}`}
              data-cursor="Explore"
              className={`crpf-iridescent-card group relative flex w-[84vw] max-w-[540px] shrink-0 snap-center flex-col overflow-hidden rounded-3xl border border-platinum/25 bg-sapphire-card/90 shadow-editorial-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-electric/65 lg:w-[500px] ${
                idx % 2 === 1 ? 'lg:mt-8' : ''
              }`}
            >
              <div data-cursor-view="View" className="relative h-64 overflow-hidden border-b border-platinum/15">
                <img
                  src={card.image}
                  alt={card.title}
                  loading="lazy"
                  style={{
                    transform: 'scale(1.12) translateX(calc((var(--track-p, 0) - 0.5) * -36px))',
                  }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.16]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/95 via-midnight/30 to-transparent" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 right-5 font-display text-5xl font-bold tracking-tight text-champagne/20"
                >
                  {card.year}
                </span>
                <div className="absolute left-5 right-5 top-4 flex items-center justify-between">
                  <span className="rounded-full border border-electric/45 bg-midnight/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-electric-glow backdrop-blur-md">
                    0{idx + 1} · {card.categoryLabel}
                  </span>
                  <span className="rounded-full border border-platinum/25 bg-midnight/75 px-2.5 py-0.5 text-[10px] font-bold text-platinum backdrop-blur-md">
                    {card.year}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-display text-2xl font-bold leading-snug text-ice group-hover:text-electric-glow transition-colors">
                  {card.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-platinum/85">{card.summary}</p>
                <p className="mt-4 border-t border-platinum/15 pt-4 text-xs font-medium text-platinum/70">
                  {card.meta}
                </p>
                <div className="mt-5">
                  <CtaButton
                    to={`/research/${card.recordType}/${card.slug}`}
                    variant="glass"
                    className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    <span>View Research</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </CtaButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
    </div>
  );
}
