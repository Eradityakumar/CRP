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
    'border-[#DECDB9] bg-[#FAF6EF] text-[#241C18] shadow-[0_24px_60px_-24px_rgba(36,28,24,0.22)]',
  champagne:
    'border-[#C5A572]/60 bg-[#EFE4D6] text-[#241C18] shadow-[0_24px_60px_-24px_rgba(36,28,24,0.26)]',
  bronze:
    'border-[#A78B71]/60 bg-[#DECDB9] text-[#241C18] shadow-[0_24px_60px_-24px_rgba(36,28,24,0.3)]',
  espresso:
    'border-[#A78B71]/45 bg-[#3A2B22] text-[#FAF6EF] shadow-[0_28px_65px_-24px_rgba(12,8,6,0.55)]',
  mocha:
    'border-[#C5A572]/45 bg-[#241C18] text-[#FAF6EF] shadow-[0_28px_65px_-24px_rgba(12,8,6,0.62)]',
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
                  ? 'border-[#C5A572]/60 bg-[#C5A572]/15 text-[#DECDB9]'
                  : 'border-[#A78B71]/45 bg-white/75 text-[#604536]'
              }`}
            >
              {item.indexLabel}
            </span>
            <span
              className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
                isDark ? 'text-[#C5A572]' : 'text-[#604536]'
              }`}
            >
              {item.eyebrow}
            </span>
          </div>
          {item.highlight && (
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                isDark
                  ? 'border border-[#DECDB9]/25 bg-[#241C18]/70 text-[#DECDB9]'
                  : 'border border-[#604536]/20 bg-white/80 text-[#604536]'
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
            isDark ? 'text-[#DECDB9]/90' : 'text-[#5A473C]'
          }`}
        >
          {item.description}
        </p>

        {item.to && (
          <div className="mt-6">
            <Link
              to={item.to}
              className={`crpf-link-underline inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider ${
                isDark ? 'text-[#C5A572] hover:text-[#FAF6EF]' : 'text-[#604536] hover:text-[#241C18]'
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
