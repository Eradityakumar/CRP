import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface MotionSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

/**
 * Bidirectional scroll-linked reveal using GSAP ScrollTrigger.
 * Enters smoothly from 50px vertical offset / scale 0.96 -> 1 / opacity 0 -> 1,
 * holds crystal-clear in viewport, and reverses symmetrically when scrolling upward.
 */
export function MotionReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: MotionSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const small = isMobileViewport();
    const yDist = small ? 22 : 50;
    const xDist = small ? 18 : 42;
    const fromScale = small ? 0.985 : 0.96;

    const fromVars: gsap.TweenVars =
      direction === 'left'
        ? { opacity: small ? 0.65 : 0.45, x: -xDist, y: 0, scale: fromScale }
        : direction === 'right'
          ? { opacity: small ? 0.65 : 0.45, x: xDist, y: 0, scale: fromScale }
          : direction === 'down'
            ? { opacity: small ? 0.65 : 0.45, x: 0, y: -yDist, scale: fromScale }
            : direction === 'scale'
              ? { opacity: small ? 0.65 : 0.45, x: 0, y: small ? 14 : 24, scale: small ? 0.985 : 0.96 }
              : { opacity: small ? 0.65 : 0.45, x: 0, y: yDist, scale: fromScale };

    const ctx = gsap.context(() => {
      // Elements already visible above/near fold animate immediately via scrubbed timeline state
      const rect = el.getBoundingClientRect();
      const initiallyVisible = rect.top < window.innerHeight * 1.1;

      if (initiallyVisible) {
        gsap.fromTo(
          el,
          { ...fromVars, opacity: 0.72 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            duration: small ? 0.34 : 0.45,
            delay,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 100%',
          end: small ? 'top 82%' : 'top 80%',
          scrub: small ? 0.2 : 0.3,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        el,
        fromVars,
        { opacity: 1, x: 0, y: 0, scale: 1, ease: 'power2.out' }
      );
    }, el);

    return () => ctx.revert();
  }, [delay, direction]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Bidirectional GSAP ScrollTrigger section choreography:
 * - Enters cleanly: opacity 0 -> 1, y 50px -> 0, scale 0.96 -> 1, subtle 3D tilt
 * - Holds sharp through active viewport band
 * - Exits top of viewport: fades smoothly, scales 1 -> 0.96, shifts upward
 * Reverses identically when scrolling back up.
 */
export function ScrollDepthBand({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const small = isMobileViewport();

    const ctx = gsap.context(() => {
      if (small) {
        // Lighter mobile depth without perspective tilt or premature fade-out
        gsap.fromTo(
          el,
          { opacity: 0.72, y: 18, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 62%',
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          }
        );
        return;
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 100%',
          end: 'bottom top',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      // Settle to crisp opacity: 1 within first 10% of entry, hold fully visible across section,
      // and only subtly ease scale/lift in the final 8% after most content has left the screen.
      tl.fromTo(
        el,
        { opacity: 0.84, y: 20, scale: 0.985, rotateX: 0.8, transformPerspective: 1200 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.1,
          ease: 'power2.out',
        }
      )
        .to(el, { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.82 })
        .to(el, {
          opacity: 0.88,
          y: -18,
          scale: 0.975,
          rotateX: -1.0,
          duration: 0.08,
          ease: 'power1.in',
        });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div style={{ perspective: '1200px' }}>
      <div ref={ref} className={`will-change-transform ${className}`}>
        {children}
      </div>
    </div>
  );
}

/**
 * Multi-layer parallax wrapper powered by GSAP ScrollTrigger.
 * Assign distinct speeds to background, foreground, typography, and decorative elements.
 */
export function ParallaxLayer({
  children,
  className = '',
  speed = 0.2,
  rotate = 0,
  blurOnExit = false,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  rotate?: number;
  blurOnExit?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const small = isMobileViewport();
    const shift = speed * (small ? 32 : 90);
    const activeRotate = small ? 0 : rotate;
    const applyBlur = !small && blurOnExit;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        el,
        { y: shift, rotation: -activeRotate, filter: 'blur(0px)' },
        { y: 0, rotation: 0, filter: 'blur(0px)', duration: 0.65, ease: 'none' }
      ).to(el, {
        y: -shift,
        rotation: activeRotate,
        filter: applyBlur ? 'blur(3.5px)' : 'blur(0px)',
        duration: 0.35,
        ease: 'none',
      });
    }, el);

    return () => ctx.revert();
  }, [speed, rotate, blurOnExit]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/**
 * Layered parallax & controlled exit blur for standalone decorative/feature photography.
 * Typography outside this frame remains sharp at all scroll positions.
 */
export function ImageParallaxFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const triggerEl = ref.current;
    const innerEl = innerRef.current;
    if (!triggerEl || !innerEl || prefersReducedMotion()) return;

    const small = isMobileViewport();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        innerEl,
        { y: small ? 10 : 24, scale: small ? 1.04 : 1.09, filter: 'blur(0px)' },
        { y: 0, scale: 1.01, filter: 'blur(0px)', duration: 0.68, ease: 'none' }
      ).to(innerEl, {
        y: small ? -10 : -24,
        scale: small ? 0.99 : 0.97,
        filter: small ? 'blur(0px)' : 'blur(3.5px)',
        duration: 0.32,
        ease: 'none',
      });
    }, triggerEl);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

/**
 * Curtain + clip-path mask reveal with progressive image zoom, linked to scroll progress
 * in both directions so images unclip cleanly entering and never remain hidden.
 */
export function ImageReveal({
  children,
  className = '',
}: MotionSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const maskEl = maskRef.current;
    const curtainEl = curtainRef.current;
    if (!el || !maskEl || !curtainEl || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 97%',
          end: 'top 68%',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        maskEl,
        { clipPath: 'inset(10% 0% 0% 0%)', scale: 1.07, opacity: 0.65 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1, ease: 'power2.out' },
        0
      ).fromTo(
        curtainEl,
        { scaleY: 1, opacity: 0.6 },
        { scaleY: 0, opacity: 0, ease: 'power2.out' },
        0
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <div ref={maskRef} className="h-full w-full will-change-transform">
        {children}
      </div>
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 origin-top bg-gradient-to-b from-[#073B70]/80 via-[#0068BE]/60 to-[#279AF1]/45 opacity-0"
      />
    </div>
  );
}

/**
 * Scroll-linked staggered card/element container: animates all `[data-stagger-item]`
 * descendants sequentially (50px -> 0, scale 0.96 -> 1, opacity 0 -> 1) and reverses upward.
 */
export function ScrollStaggerGroup({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const targets = el.querySelectorAll<HTMLElement>('[data-stagger-item]');
    if (!targets.length) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 97%',
          end: 'top 68%',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        targets,
        { opacity: 0.45, y: 32, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, stagger: 0.1, ease: 'power2.out' }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Scroll-linked kinetic display heading that tightens tracking & glides upward cleanly
 * as the visitor scrolls toward it, reversing naturally on scroll up.
 */
export function KineticHeading({
  children,
  className = '',
  as = 'h2',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'h2' | 'h3';
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { letterSpacing: '0.03em', y: 18, opacity: 0.82 },
        {
          letterSpacing: '-0.015em',
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            end: 'top 68%',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const Tag = as === 'h3' ? 'h3' : 'h2';

  return (
    <div ref={ref}>
      <Tag className={className}>{children}</Tag>
    </div>
  );
}

/**
 * Oversized editorial display typography drifting horizontally behind foreground imagery.
 */
export function KineticBackdropText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const span = spanRef.current;
    if (!el || !span || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        span,
        { x: -65 },
        {
          x: 75,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none select-none overflow-hidden">
      <span
        ref={spanRef}
        className={`inline-block whitespace-nowrap font-display font-bold uppercase will-change-transform ${className}`}
      >
        {text}
      </span>
    </div>
  );
}
