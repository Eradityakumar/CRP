import { useEffect, useState } from 'react';

/**
 * Desktop-only champagne cursor system:
 * - Precision champagne center dot + lagged smooth follower ring
 * - Soft ambient champagne spotlight
 * - Minimal "View" tag ONLY over research/facility imagery ([data-cursor-view])
 * - Hidden seamlessly over text inputs, selects, buttons/controls where native cursor matters,
 *   and completely disabled on touch and prefers-reduced-motion devices.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [dotPos, setDotPos] = useState({ x: -100, y: -100 });
  const [ringPos, setRingPos] = useState({ x: -100, y: -100 });
  const [interactive, setInteractive] = useState(false);
  const [viewLabel, setViewLabel] = useState<string | null>(null);
  const [suppressed, setSuppressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      setDotPos({ x: targetX, y: targetY });
      setRingPos({ x: ringX, y: ringY });
      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const isFormOrText = Boolean(
        target?.closest('input, textarea, select, [contenteditable], .no-custom-cursor')
      );
      setSuppressed(isFormOrText);

      const viewEl = target?.closest('[data-cursor-view]') as HTMLElement | null;
      const explicitLabel = viewEl?.getAttribute('data-cursor-view') || null;
      setViewLabel(!isFormOrText && explicitLabel ? explicitLabel : null);

      const control = target?.closest('a, button, [role="tab"], summary, [data-cursor]');
      setInteractive(!isFormOrText && Boolean(control));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  const showCursor = visible && !suppressed;
  const ringClass = viewLabel
    ? 'h-14 w-14 border-[#DCE7F2]/95 bg-[#073B70]/50 backdrop-blur-[2px]'
    : interactive
      ? 'h-9 w-9 border-[#279AF1]/90 bg-[#9DD8FF]/18 backdrop-blur-[1px]'
      : 'h-6 w-6 border-[#9DD8FF]/70 bg-transparent';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9998] hidden lg:block">
      {/* Subtle Cursor-Following Champagne Ambient Spotlight & Outer Follower Ring */}
      <div
        style={{
          transform: `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`,
          opacity: showCursor ? 1 : 0,
          transition: 'opacity 180ms ease-out',
        }}
        className="absolute left-0 top-0"
      >
        <div
          className="-translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            position: 'absolute',
            width: viewLabel ? '280px' : '215px',
            height: viewLabel ? '280px' : '215px',
            background:
              'radial-gradient(circle, rgba(39,154,241,0.16) 0%, rgba(157,216,255,0.06) 46%, transparent 72%)',
          }}
        />
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-200 ${ringClass}`}
        >
          {viewLabel && (
            <span className="font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-[#F0F9FF]">
              {viewLabel}
            </span>
          )}
        </div>
      </div>

      {/* Precision Azure & Silver Core Dot */}
      <div
        style={{
          transform: `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`,
          opacity: showCursor && !viewLabel ? 1 : 0,
          transition: 'opacity 150ms ease-out',
        }}
        className="absolute left-0 top-0"
      >
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#279AF1] shadow-[0_0_8px_rgba(39,154,241,0.95)] ring-1 ring-[#DCE7F2]/80" />
      </div>
    </div>
  );
}
