import { useScroll, motion, useReducedMotion } from 'framer-motion';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[80] h-[2.5px] origin-left bg-gradient-to-r from-[#073B70] via-[#0068BE] to-[#279AF1] shadow-[0_0_12px_rgba(39,154,241,0.65)]"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
