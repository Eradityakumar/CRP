import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { apiRequest } from '../services/api';
import { WebsiteSettings } from '../types';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollProgressBar } from './ScrollProgressBar';
import { CustomCursor } from './CustomCursor';

gsap.registerPlugin(ScrollTrigger);

export function PublicLayout() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const firstRenderRef = useRef(true);
  const [navStep, setNavStep] = useState(0);

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<WebsiteSettings>('/public/settings'),
    staleTime: 5 * 60 * 1000,
  });

  // Smooth native-feeling scroll synchronized cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Scroll to top cleanly when switching routes & trigger non-blocking champagne curtain reveal
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
    } else {
      setNavStep((n) => n + 1);
    }
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [location.pathname, location.hash]);

  // Keep GSAP ScrollTrigger positions synced cleanly after async API content / images settle
  useEffect(() => {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') return;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    ro.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-midnight text-ice">
      <ScrollProgressBar />
      <CustomCursor />
      {navStep > 0 && !prefersReduced && (
        <motion.div
          key={`curtain-${navStep}`}
          initial={{ scaleY: 1, opacity: 0.85 }}
          animate={{ scaleY: 0, opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[85] origin-top bg-gradient-to-b from-[#073B70] via-[#0068BE] to-[#279AF1]"
          aria-hidden="true"
        />
      )}
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <Navbar settings={settings} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <motion.div
          key={location.pathname}
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet context={{ settings }} />
        </motion.div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
