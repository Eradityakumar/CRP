import { useRef } from 'react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface StackingCardItem {
  id: string;
  indexLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  highlight?: string;
  tone?: 'mocha' | 'espresso' | 'champagne' | 'ivory' | 'bronze';
  to?: string;
  linkLabel?: string;
}

const TONE_MAP: Record<NonNullable<StackingCardItem['tone']>, string> = {
  ivory:
    'border-[#9DD8FF]/75 bg-[#F0F9FF] text-[#073B70] shadow-[0_24px_60px_-24px_rgba(7,59,112,0.18)]',
  champagne:
    'border-[#279AF1]/45 bg-[#E1F3FF] text-[#073B70] shadow-[0_24px_60px_-24px_rgba(0,104,190,0.22)]',
  bronze:
    'border-[#0068BE]/45 bg-[#CFEBFD] text-[#073B70] shadow-[0_24px_60px_-24px_rgba(0,104,190,0.24)]',
  espresso:
    'border-[#279AF1]/50 bg-[#0068BE] text-[#F0F9FF] shadow-[0_28px_65px_-24px_rgba(7,59,112,0.52)]',
  mocha:
    'border-[#9DD8FF]/40 bg-[#073B70] text-[#F0F9FF] shadow-[0_28px_65px_-24px_rgba(4,36,71,0.62)]',
};

function StackCard({
  item,
  idx,
  total,
  progress,
  prefersReduced,
}: {
  item: StackingCardItem;
  idx: number;
  total: number;
  progress: MotionValue<number>;
  prefersReduced: boolean | null;
}) {
  const tone = item.tone || (idx % 2 === 0 ? 'ivory' : 'champagne');
  const isDark = tone === 'mocha' || tone === 'espresso';
  const rangeStart = idx * (1 / Math.max(1, total));
  const targetScale = 1 - Math.max(0, total - 1 - idx) * 0.035;

  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);
  const brightness = useTransform(progress, [rangeStart, 1], [1, 0.94 - (total - 1 - idx) * 0.015]);

  return (
    <div
      className={prefersReduced ? 'mb-5' : 'sticky mb-8'}
      style={
        prefersReduced
          ? undefined
          : {
              top: `calc(6.25rem + ${idx * 18}px)`,
            }
      }
    >
      <motion.article
        style={
          prefersReduced
            ? undefined
            : {
                scale,
                filter: brightness as unknown as string,
                transformOrigin: 'top center',
              }
        }
        className={`rounded-3xl border p-7 transition-shadow duration-300 sm:p-9 ${TONE_MAP[tone]}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-4">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-8 min-w-[2.25rem] items-center justify-center rounded-full border px-2.5 font-display text-xs font-bold tracking-widest ${
                isDark
                  ? 'border-[#9DD8FF]/55 bg-[#279AF1]/25 text-[#F0F9FF]'
                  : 'border-[#0068BE]/35 bg-white/85 text-[#0068BE]'
              }`}
            >
              {item.indexLabel}
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
                isDark ? 'text-[#9DD8FF]' : 'text-[#0068BE]'
              }`}
            >
              {item.eyebrow}
            </span>
          </div>
          {item.highlight && (
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                isDark
                  ? 'border border-[#9DD8FF]/35 bg-[#073B70]/75 text-[#F0F9FF]'
                  : 'border border-[#0068BE]/25 bg-white/85 text-[#073B70]'
              }`}
            >
              {item.highlight}
            </span>
          )}
        </div>

        <h3 className="mt-5 font-display text-2xl font-bold leading-snug sm:text-3xl">
          {item.title}
        </h3>
        <p
          className={`mt-3 text-sm leading-relaxed sm:text-base ${
            isDark ? 'text-[#CFEBFD]' : 'text-[#16426B]'
          }`}
        >
          {item.description}
        </p>

        {item.to && (
          <div className="mt-6">
            <Link
              to={item.to}
              className={`crpf-link-underline inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                isDark ? 'text-[#9DD8FF] hover:text-[#F0F9FF]' : 'text-[#0068BE] hover:text-[#073B70]'
              }`}
            >
              <span>{item.linkLabel || 'Explore Pathway'}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </motion.article>
    </div>
  );
}

/**
 * Scroll-linked sticky stacking card showcase.
 * Note: Parent sections must NOT use overflow-hidden (use overflow-x-clip) so sticky offsets work cleanly.
 */
export function StackingCards({
  items,
  className = '',
}: {
  items: StackingCardItem[];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end end'],
  });

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {items.map((item, idx) => (
        <StackCard
          key={item.id}
          item={item}
          idx={idx}
          total={items.length}
          progress={scrollYProgress}
          prefersReduced={prefersReduced}
        />
      ))}
    </div>
  );
}
