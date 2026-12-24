import { useEffect, useState } from 'react';

/**
 * Refined architectural champagne ring cursor for desktop fine-pointer devices.
 * Subtle hairline geometry with zero opaque text badges obstructing content;
 * automatically disabled on touch and reduced-motion devices.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [interactive, setInteractive] = useState(false);
  const [mediaTarget, setMediaTarget] = useState(false);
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
    let currentX = -100;
    let currentY = -100;

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      setPos({ x: currentX, y: currentY });
      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const isFormControl = Boolean(
        target?.closest('input, textarea, select, [contenteditable], .no-custom-cursor')
      );
      setSuppressed(isFormControl);
      const isVisual = Boolean(target?.closest('[data-cursor], img'));
      setMediaTarget(!isFormControl && isVisual);
      const control = target?.closest('a, button, [role="tab"], summary, [data-cursor]');
      setInteractive(!isFormControl && Boolean(control));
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

  const ringClass = mediaTarget
    ? 'h-11 w-11 border-[#C5A572]/90 bg-[#DECDB9]/15 backdrop-blur-[1px]'
    : interactive
      ? 'h-8 w-8 border-[#C5A572]/85 bg-[#DECDB9]/10 backdrop-blur-[1px]'
      : 'h-5 w-5 border-[#A78B71]/55 bg-transparent';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9998] hidden lg:block"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
        opacity: visible && !suppressed ? 1 : 0,
        transition: 'opacity 180ms ease-out',
      }}
    >
      {/* Subtle Cursor-Following Champagne Ambient Spotlight */}
      <div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-300"
        style={{
          position: 'absolute',
          width: mediaTarget ? '260px' : '210px',
          height: mediaTarget ? '260px' : '210px',
          background:
            'radial-gradient(circle, rgba(197,165,114,0.12) 0%, rgba(222,205,185,0.04) 45%, transparent 72%)',
        }}
      />
      {/* Refined Hairline Architectural Ring */}
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 ${ringClass}`}
      />
    </div>
  );
}
