import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { InnovationVertical } from '../types';
import { VerticalIcon } from './VerticalIcon';
import { CtaButton } from './CtaButton';

interface HubCoordinate {
  x: number;
  y: number;
}

// 6 hexagonal orbital nodes surrounding central hub (cx=300, cy=250 in 600x500 viewBox)
const HUB_COORDS: HubCoordinate[] = [
  { x: 300, y: 58 },
  { x: 485, y: 152 },
  { x: 485, y: 348 },
  { x: 300, y: 442 },
  { x: 115, y: 348 },
  { x: 115, y: 152 },
];

const VERTICAL_BACKDROPS = [
  '/images/hero-research-lab.webp',
  '/images/incubation-hub.webp',
  '/images/training-workshop.webp',
  '/images/about-campus-atrium.webp',
  '/images/hero-research-lab.webp',
  '/images/about-campus-atrium.webp',
];

export function InnovationEcosystem({ verticals }: { verticals: InnovationVertical[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hubTilt, setHubTilt] = useState({ rx: 0, ry: 0 });
  const carouselRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  if (!verticals.length) return null;

  const active = verticals[activeIdx] || verticals[0];
  const activeBackdrop = VERTICAL_BACKDROPS[activeIdx % VERTICAL_BACKDROPS.length];

  const handleHubMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHubTilt({ rx: -ny * 7, ry: nx * 9 });
  };

  const scrollCarouselTo = (index: number) => {
    setActiveIdx(index);
    const track = carouselRef.current;
    if (!track) return;
    const child = track.children[index] as HTMLElement | undefined;
    if (child) {
      child.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  return (
    <section
      id="ecosystem"
      className="relative overflow-hidden border-y border-platinum/15 bg-midnight py-24 text-ice"
    >
      {/* Dynamic Background Imagery Synced with Active Vertical */}
      <AnimatePresence mode="sync">
        <motion.div
          key={activeBackdrop}
          initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 0.14, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          <img src={activeBackdrop} alt="" className="h-full w-full object-cover" loading="eager" />
        </motion.div>
      </AnimatePresence>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-midnight/95 via-midnight/85 to-midnight"
        aria-hidden="true"
      />
      <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
      <div
        className="crpf-ambient-glow pointer-events-none absolute left-1/3 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/15 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="crpf-ambient-glow pointer-events-none absolute right-1/4 top-1/3 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-prism/15 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-platinum/15 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric/45 bg-sapphire/70 px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.2em] text-electric-glow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>02 / Interactive Research Ecosystem</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ice sm:text-5xl">
              One Connected Core. <span className="crpf-text-electric-shimmer">Six Innovation Engines.</span>
            </h2>
          </div>
          <Link
            to="/verticals"
            className="crpf-link-underline text-sm font-semibold text-platinum hover:text-ice"
          >
            <span>Explore Full Verticals Architecture</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop Interactive Hub Diagram + Live Showcase Stage */}
        <div className="mt-14 hidden items-center gap-10 lg:grid lg:grid-cols-12">
          {/* Left 7 cols: Cursor-Responsive 3D Perspective Orbital Hub */}
          <div
            className="relative lg:col-span-7"
            style={{ perspective: '1100px' }}
            onMouseMove={handleHubMouseMove}
            onMouseLeave={() => setHubTilt({ rx: 0, ry: 0 })}
          >
            <div
              style={
                prefersReduced
                  ? undefined
                  : {
                      transform: `rotateX(${hubTilt.rx}deg) rotateY(${hubTilt.ry}deg)`,
                      transformStyle: 'preserve-3d',
                      transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                    }
              }
              className="relative mx-auto aspect-[6/5] max-w-[620px]"
            >
              {/* Orbital SVG Conduits */}
              <svg
                viewBox="0 0 600 500"
                className="h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="hub-core-grad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#279AF1" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#0068BE" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#073B70" stopOpacity="0.08" />
                  </radialGradient>
                  <linearGradient id="hub-active-beam" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#9DD8FF" />
                    <stop offset="50%" stopColor="#F0F9FF" />
                    <stop offset="100%" stopColor="#279AF1" />
                  </linearGradient>
                </defs>

                {/* Rotating Geometric Coordinate Rings */}
                <circle
                  cx="300"
                  cy="250"
                  r="198"
                  fill="none"
                  stroke="#9DD8FF"
                  strokeOpacity="0.26"
                  strokeDasharray="6 8"
                  className="crpf-ring-spin-slow"
                />
                <circle
                  cx="300"
                  cy="250"
                  r="128"
                  fill="none"
                  stroke="#279AF1"
                  strokeOpacity="0.48"
                  strokeDasharray="12 6"
                  className="crpf-ring-spin-reverse"
                />
                <circle cx="300" cy="250" r="70" fill="url(#hub-core-grad)" />

                {/* Animated Conduits Connecting Central Hub to All 6 Verticals */}
                {verticals.slice(0, 6).map((v, idx) => {
                  const pt = HUB_COORDS[idx];
                  const isActive = idx === activeIdx;
                  return (
                    <g key={v.id}>
                      <line
                        x1="300"
                        y1="250"
                        x2={pt.x}
                        y2={pt.y}
                        stroke={isActive ? 'url(#hub-active-beam)' : '#9DD8FF'}
                        strokeOpacity={isActive ? 0.56 : 0.24}
                        strokeWidth={isActive ? 3 : 1.15}
                      />
                      {isActive && (
                        <>
                          <line
                            x1="300"
                            y1="250"
                            x2={pt.x}
                            y2={pt.y}
                            stroke="url(#hub-active-beam)"
                            strokeWidth="2.4"
                            className="crpf-conduit-flow"
                          />
                          <circle r="4.5" fill="#F0F9FF" fillOpacity="0.95">
                            <animateMotion
                              dur="2.4s"
                              repeatCount="indefinite"
                              path={`M 300 250 L ${pt.x} ${pt.y}`}
                            />
                          </circle>
                          <circle cx={pt.x} cy={pt.y} r="36" fill="#279AF1" fillOpacity="0.2" />
                          <circle cx={pt.x} cy={pt.y} r="22" fill="#9DD8FF" fillOpacity="0.26" />
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Central Interactive Research Core */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-electric/70 bg-sapphire-deep/95 text-center shadow-electric-glow backdrop-blur-xl">
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-electric-glow">
                  CRPF
                </span>
                <span className="mt-0.5 font-display text-xs font-bold leading-tight text-ice">
                  Research Hub
                </span>
                <span className="mt-1 text-[9px] font-semibold text-prism-glow">
                  0{activeIdx + 1} Active
                </span>
              </div>

              {/* 6 Interactive Orbital Node Buttons */}
              {verticals.slice(0, 6).map((v, idx) => {
                const pt = HUB_COORDS[idx];
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    data-cursor="Inspect"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      left: `${(pt.x / 600) * 100}%`,
                      top: `${(pt.y / 500) * 100}%`,
                    }}
                    className={`group absolute flex w-44 -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left backdrop-blur-xl transition-all duration-300 ${
                      isActive
                        ? 'z-20 scale-105 border-electric bg-sapphire shadow-electric-glow'
                        : 'z-10 border-platinum/20 bg-midnight/85 hover:border-electric/60 hover:bg-sapphire-card'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        isActive
                          ? 'border-electric-glow bg-electric text-ice'
                          : 'border-platinum/20 bg-sapphire/70 text-electric-glow group-hover:border-electric/50'
                      }`}
                    >
                      <VerticalIcon name={v.iconName} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-display text-[9.5px] font-bold uppercase tracking-widest text-electric-glow">
                        0{idx + 1}
                      </span>
                      <span className="line-clamp-2 block text-[11px] font-bold leading-tight text-ice">
                        {v.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 cols: Active Vertical Telemetry Showcase */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-electric/35 bg-sapphire-card/85 p-8 shadow-electric-glow backdrop-blur-2xl"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-32 overflow-hidden opacity-25" aria-hidden="true">
                  <img src={activeBackdrop} alt="" className="h-full w-full object-cover" loading="eager" />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-sapphire-card" />
                </div>
                <div className="relative flex items-center justify-between border-b border-platinum/15 pb-5">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-electric/50 bg-electric/20 text-electric-glow">
                      <VerticalIcon name={active.iconName} className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-electric-glow">
                        Vertical Node 0{activeIdx + 1}
                      </span>
                      <h3 className="mt-0.5 font-display text-2xl font-bold text-ice">
                        {active.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-platinum/90">
                  {active.shortDescription}
                </p>

                {active.servicesJson?.length > 0 && (
                  <div className="mt-6 rounded-2xl border border-platinum/15 bg-midnight/65 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-electric-glow">
                      Core Service Vector
                    </p>
                    <ul className="mt-3 space-y-2">
                      {active.servicesJson.slice(0, 4).map((srv) => (
                        <li key={srv} className="flex items-start gap-2 text-xs text-ice/90">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-glow" aria-hidden="true" />
                          <span>{srv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {(active.tagsJson || []).slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-platinum/20 bg-sapphire/70 px-3 py-1 text-[10px] font-semibold text-platinum"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-7 pt-2">
                  <CtaButton
                    to={`/verticals/${active.slug}`}
                    variant="electric"
                    className="w-full py-3 text-xs font-bold uppercase tracking-wider"
                  >
                    <span>View Vertical Details</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </CtaButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile / Tablet Swipeable Interactive Carousel */}
        <div className="mt-10 lg:hidden">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-electric-glow">
              Swipe Hub Nodes (0{activeIdx + 1} / 0{verticals.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous vertical"
                onClick={() => scrollCarouselTo(Math.max(0, activeIdx - 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-platinum/25 bg-sapphire-card text-ice"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next vertical"
                onClick={() => scrollCarouselTo(Math.min(verticals.length - 1, activeIdx + 1))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-platinum/25 bg-sapphire-card text-ice"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (!el.clientWidth) return;
              const idx = Math.round(el.scrollLeft / (el.clientWidth * 0.85));
              if (idx >= 0 && idx < verticals.length) setActiveIdx(idx);
            }}
            style={{ touchAction: 'pan-y' }}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
          >
            {verticals.map((v, idx) => (
              <div
                key={v.id}
                className="w-[86vw] max-w-md shrink-0 snap-center rounded-3xl border border-electric/35 bg-sapphire-card/85 p-6 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric/50 bg-electric text-ice">
                    <VerticalIcon name={v.iconName} className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-electric-glow">
                      Node 0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-ice">{v.title}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-platinum/90">{v.shortDescription}</p>
                <div className="mt-5">
                  <CtaButton
                    to={`/verticals/${v.slug}`}
                    variant="electric"
                    className="w-full py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    <span>View Details</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </CtaButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
