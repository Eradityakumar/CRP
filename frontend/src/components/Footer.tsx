import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Globe, Linkedin, Mail, MapPin, Shield } from 'lucide-react';
import { WebsiteSettings } from '../types';
import { CtaButton } from './CtaButton';

export function Footer({ settings }: { settings?: WebsiteSettings }) {
  const year = new Date().getFullYear();
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-platinum/15 bg-midnight text-platinum">
      {/* Animated Royal Amethyst Aurora Glow & Subtle Metallic Grain */}
      <div className="crpf-grain-texture pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="crpf-ambient-glow pointer-events-none absolute -left-32 -top-32 h-[440px] w-[440px] rounded-full bg-electric/25 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="crpf-ambient-glow pointer-events-none absolute -bottom-32 right-0 h-[400px] w-[400px] rounded-full bg-prism/20 blur-[130px]"
        aria-hidden="true"
      />
      <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-20 sm:px-6 lg:px-8">
        {/* Oversized Collaboration Headline */}
        <div className="grid items-end gap-10 border-b border-platinum/15 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric/40 bg-sapphire/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-electric-glow">
              Cambrian Research Park Foundation
            </span>
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.03] tracking-tight text-ice sm:text-6xl lg:text-[68px]">
              {[
                { text: 'Architecting', cls: '' },
                { text: 'Future', cls: '' },
                { text: 'Breakthroughs', cls: 'crpf-text-electric-shimmer italic' },
                { text: 'Together.', cls: '' },
              ].map((token, idx) => (
                <span key={token.text} className="mr-[0.24em] inline-block align-bottom pb-1 last:mr-0">
                  <motion.span
                    initial={prefersReduced ? false : { y: 18, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.05 }}
                    transition={{
                      duration: 0.56,
                      delay: idx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block ${token.cls}`}
                  >
                    {token.text}
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
            <CtaButton to="/partnerships#collaborate-form" variant="electric" className="min-h-[52px] px-7 py-3.5 text-sm font-bold">
              <span>Initiate Collaboration</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </CtaButton>
            <CtaButton
              type="button"
              onClick={scrollToTop}
              variant="glass"
              className="px-4 py-2 text-xs font-semibold"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-electric-glow transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
            </CtaButton>
          </div>
        </div>

        {/* Institutional Columns */}
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric/60 bg-sapphire font-display text-lg font-bold text-ice shadow-electric-glow">
                CR
              </div>
              <div>
                <p className="font-display text-base font-bold text-ice">
                  {settings?.siteName || 'Cambrian Research Park Foundation'}
                </p>
                <p className="text-xs font-medium text-electric-glow">
                  {settings?.tagline || 'Innovation · Research · Training'}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-platinum/75">
              {settings?.footerText ||
                'Section 8 Not-for-Profit Company under the Companies Act, 2013 (subject to client verification). An initiative of Cambridge Institute of Technology.'}
            </p>
            <div className="flex items-center gap-2.5 pt-2">
              <Link
                to="/partnerships"
                aria-label="Institutional Partnerships Network"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-platinum/20 bg-sapphire-card/70 text-platinum transition-colors hover:border-electric hover:text-ice"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/people"
                aria-label="Researcher Profiles & LinkedIn Channels"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-platinum/20 bg-sapphire-card/70 text-platinum transition-colors hover:border-electric hover:text-ice"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={`mailto:${settings?.directorEmail || 'director@crpf.cit.edu.in'}`}
                aria-label="Email CRPF Directorate"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-platinum/20 bg-sapphire-card/70 text-platinum transition-colors hover:border-electric hover:text-ice"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-ice">
              Ecosystem
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="crpf-link-underline text-platinum/80 hover:text-ice">About CRPF</Link></li>
              <li><Link to="/verticals" className="crpf-link-underline text-platinum/80 hover:text-ice">Innovation Verticals</Link></li>
              <li><Link to="/people" className="crpf-link-underline text-platinum/80 hover:text-ice">People &amp; Expertise</Link></li>
              <li><Link to="/research" className="crpf-link-underline text-platinum/80 hover:text-ice">Research &amp; Impact</Link></li>
              <li><Link to="/news-events" className="crpf-link-underline text-platinum/80 hover:text-ice">News &amp; Events</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-ice">
              Programmes &amp; Access
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/training" className="crpf-link-underline text-platinum/80 hover:text-ice">Training Programmes</Link></li>
              <li><Link to="/incubation" className="crpf-link-underline text-platinum/80 hover:text-ice">Startup Incubation</Link></li>
              <li><Link to="/partnerships" className="crpf-link-underline text-platinum/80 hover:text-ice">Industry Partnerships</Link></li>
              <li><Link to="/contact" className="crpf-link-underline text-platinum/80 hover:text-ice">Contact &amp; Enquiries</Link></li>
              <li>
                <Link to="/admin/login" className="crpf-link-underline text-platinum/65 hover:text-electric-glow">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Admin Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-platinum/15 bg-sapphire-card/55 p-6 backdrop-blur-md lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.18em] text-electric-glow">
              Official Location
            </h3>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-platinum/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
                <span>
                  {settings?.contactAddress ||
                    'Cambridge Institute of Technology Campus, Bangalore, Karnataka — 560036'}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
                <a
                  href={`mailto:${settings?.directorEmail || 'director@crpf.cit.edu.in'}`}
                  className="crpf-link-underline text-ice hover:text-electric-glow"
                >
                  {settings?.directorEmail || 'director@crpf.cit.edu.in'}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Baseline */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-platinum/15 pt-6 text-xs text-platinum/60 sm:flex-row sm:items-center">
          <p>© {year} Cambrian Research Park Foundation (CRPF). All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-ice">Directorate Enquiries</Link>
            <span>·</span>
            <span>Bangalore, Karnataka, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
