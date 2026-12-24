import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../services/api';
import { InnovationVertical, WebsiteSettings } from '../types';
import { CtaButton } from './CtaButton';

export function Navbar({ settings }: { settings?: WebsiteSettings }) {
  const location = useLocation();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [hoverOpened, setHoverOpened] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [compactNav, setCompactNav] = useState(false);
  const prefersReduced = useReducedMotion();

  const { data: verticals = [] } = useQuery({
    queryKey: ['public-verticals-nav'],
    queryFn: () => apiRequest<InnovationVertical[]>('/public/verticals'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 140 && y > lastY + 4) {
        setCompactNav(true);
      } else if (y < lastY - 4 || y <= 100) {
        setCompactNav(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setHoverOpened(null);
    if (drawerRef.current?.open) {
      drawerRef.current.close();
      setDrawerOpen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openDropdown) setOpenDropdown(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openDropdown]);

  const openMobileDrawer = () => {
    if (!drawerRef.current?.open) {
      drawerRef.current?.showModal();
      setDrawerOpen(true);
    }
  };

  const closeMobileDrawer = () => {
    drawerRef.current?.close();
    setDrawerOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `crpf-nav-item relative inline-flex items-center px-1.5 2xl:px-2.5 py-1.5 font-sans text-[11.5px] 2xl:text-[12px] font-medium whitespace-nowrap ${
      isActive ? 'text-midnight font-bold' : 'text-sapphire hover:text-midnight'
    }`;

  const isDropdownActive = (prefixes: string[]) =>
    prefixes.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`));

  return (
    <>
    <header className="pointer-events-none fixed left-0 right-0 top-3 z-[70] px-3 sm:px-6 lg:px-8">
      {/* Floating Glass Pill Header (compacts vertically on downward scroll, expands cleanly scrolling up) */}
      <div
        data-scrolled={scrolled}
        data-compact={compactNav}
        className={`crpf-floating-nav pointer-events-auto mx-auto flex max-w-[1380px] items-center justify-between gap-3 rounded-2xl transition-all duration-300 ${
          compactNav
            ? 'px-3.5 py-1.5 shadow-[0_14px_34px_-12px_rgba(36,28,24,0.28)] sm:px-5'
            : scrolled
              ? 'px-4 py-2 sm:px-5'
              : 'px-4 py-2.5 sm:px-6'
        }`}
      >
        {/* CRPF Futuristic Emblem & Wordmark */}
        <Link
          to="/"
          className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl focus-visible:outline-electric xl:flex-none xl:shrink-0"
          aria-label="Cambrian Research Park Foundation Home"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold/60 bg-midnight font-display text-base font-bold tracking-tight text-ice shadow-editorial transition-transform duration-300 group-hover:scale-105">
            <span>CR</span>
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
          </div>
          <div className="min-w-0 max-w-[215px] leading-tight sm:max-w-[240px] xl:max-w-[185px] 2xl:max-w-none">
            <span className="block truncate font-display text-[15px] font-bold tracking-tight text-midnight sm:text-[16px]">
              {settings?.siteName || 'Cambrian Research Park Foundation'}
            </span>
            <span className="hidden truncate font-sans text-[9px] font-bold uppercase tracking-[0.2em] text-sapphire sm:block">
              CRPF · CIT Bangalore
            </span>
          </div>
        </Link>

        {/* Minimal Desktop Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex 2xl:gap-1"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>

          {/* Innovation Verticals Glass Dropdown */}
          <div
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch' && openDropdown !== 'verticals') {
                setOpenDropdown('verticals');
                setHoverOpened('verticals');
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch' && hoverOpened === 'verticals') {
                setOpenDropdown(null);
                setHoverOpened(null);
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setOpenDropdown((prev) => (prev === 'verticals' ? null : prev));
                setHoverOpened((prev) => (prev === 'verticals' ? null : prev));
              }
            }}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'verticals'}
              aria-controls="nav-verticals-panel"
              data-active={isDropdownActive(['/verticals'])}
              onClick={() => {
                if (hoverOpened === 'verticals') {
                  setHoverOpened(null);
                  setOpenDropdown('verticals');
                } else {
                  setOpenDropdown(openDropdown === 'verticals' ? null : 'verticals');
                }
              }}
              className={`crpf-nav-item inline-flex items-center gap-1 px-2.5 py-1.5 font-sans text-[12px] font-medium whitespace-nowrap ${
                isDropdownActive(['/verticals'])
                  ? 'font-bold text-midnight'
                  : 'text-sapphire hover:text-midnight'
              }`}
            >
              <span>Verticals</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openDropdown === 'verticals' ? 'rotate-180 text-gold-dark' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {openDropdown === 'verticals' && (
                <motion.div
                  id="nav-verticals-panel"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-full w-[440px] pt-3"
                >
                  <div className="overflow-hidden rounded-2xl border border-gold/35 bg-ice/95 p-3 shadow-editorial-lg backdrop-blur-2xl">
                    <div className="flex items-center justify-between border-b border-ice-border px-2 pb-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sapphire">
                        Innovation Ecosystem
                      </span>
                      <Link
                        to="/verticals"
                        className="crpf-link-underline text-xs font-semibold text-midnight hover:text-sapphire"
                      >
                        <span>All Six Verticals</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                    <ul className="mt-2 grid grid-cols-2 gap-1.5">
                      {verticals.map((v, idx) => (
                        <li key={v.id}>
                          <Link
                            to={`/verticals/${v.slug}`}
                            className="group/sub block rounded-xl border border-transparent bg-ice-alt/75 p-3 transition-all hover:border-gold/50 hover:bg-champagne/45"
                          >
                            <span className="block font-sans text-[10px] font-bold uppercase tracking-widest text-gold-dark">
                              0{idx + 1}
                            </span>
                            <span className="mt-0.5 block font-sans text-xs font-semibold leading-snug text-midnight">
                              {v.title}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/people" className={navLinkClass}>
            People
          </NavLink>

          {/* Research & Impact Glass Dropdown */}
          <div
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch' && openDropdown !== 'research') {
                setOpenDropdown('research');
                setHoverOpened('research');
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch' && hoverOpened === 'research') {
                setOpenDropdown(null);
                setHoverOpened(null);
              }
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setOpenDropdown((prev) => (prev === 'research' ? null : prev));
                setHoverOpened((prev) => (prev === 'research' ? null : prev));
              }
            }}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'research'}
              aria-controls="nav-research-panel"
              data-active={isDropdownActive(['/research', '/incubation'])}
              onClick={() => {
                if (hoverOpened === 'research') {
                  setHoverOpened(null);
                  setOpenDropdown('research');
                } else {
                  setOpenDropdown(openDropdown === 'research' ? null : 'research');
                }
              }}
              className={`crpf-nav-item inline-flex items-center gap-1 px-2.5 py-1.5 font-sans text-[12px] font-medium whitespace-nowrap ${
                isDropdownActive(['/research', '/incubation'])
                  ? 'font-bold text-midnight'
                  : 'text-sapphire hover:text-midnight'
              }`}
            >
              <span>Research</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  openDropdown === 'research' ? 'rotate-180 text-gold-dark' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {openDropdown === 'research' && (
                <motion.div
                  id="nav-research-panel"
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-0 top-full w-72 pt-3"
                >
                  <div className="space-y-1.5 rounded-2xl border border-gold/35 bg-ice/95 p-2.5 shadow-editorial-lg backdrop-blur-2xl">
                    {[
                      {
                        to: '/research',
                        idx: '01',
                        label: 'Research Portfolio & Outcomes',
                        hint: 'Patents, publications & deployed solutions',
                      },
                      {
                        to: '/incubation',
                        idx: '02',
                        label: 'Startup Incubation Cell',
                        hint: 'Venture intake, lab access & IP mentorship',
                      },
                    ].map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        className="block rounded-xl border border-transparent bg-ice-alt/75 p-3 transition-all hover:border-gold/50 hover:bg-champagne/45"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-gold-dark">
                            {sub.idx}
                          </span>
                          <ArrowRight className="h-3 w-3 text-sapphire" aria-hidden="true" />
                        </div>
                        <span className="mt-1 block font-sans text-xs font-bold text-midnight">{sub.label}</span>
                        <span className="mt-0.5 block font-sans text-[11px] text-sapphire">{sub.hint}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/training" className={navLinkClass}>
            Training Programmes
          </NavLink>
          <NavLink to="/partnerships" className={navLinkClass}>
            Partnerships
          </NavLink>
          <NavLink to="/news-events" className={navLinkClass}>
            News
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right: Magnetic Collaborate CTA + Mobile Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <CtaButton
            to="/partnerships#collaborate-form"
            variant="electric"
            className="hidden px-4 py-2 text-xs font-bold whitespace-nowrap md:inline-flex"
          >
            <span>Collaborate With Us</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </CtaButton>

          <button
            type="button"
            onClick={openMobileDrawer}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-gold/45 bg-midnight px-2.5 text-ice transition-colors hover:border-gold xl:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            <span className="ml-1.5 hidden text-xs font-semibold sm:inline">Menu</span>
          </button>
        </div>
      </div>
    </header>

      {/* Animated Native <dialog> Navigation Drawer (sibling to pointer-events-none header) */}
      <dialog
        id="mobile-nav-drawer"
        ref={drawerRef}
        aria-label="Site Navigation"
        onClick={(e) => {
          if (e.target === drawerRef.current) closeMobileDrawer();
        }}
        onCancel={closeMobileDrawer}
        className="crpf-dialog pointer-events-auto fixed inset-y-0 right-0 ml-auto mr-0 h-full max-h-none w-full max-w-sm bg-midnight text-ice shadow-2xl"
      >
        <div className="flex h-full flex-col overflow-y-auto border-l border-electric/30 bg-sapphire-aurora p-6">
          <div className="flex items-center justify-between border-b border-platinum/15 pb-4">
            <div>
              <span className="block font-display text-lg font-bold text-ice">CRPF Ecosystem</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-electric-glow">
                Navigation Directory
              </span>
            </div>
            <button
              type="button"
              onClick={closeMobileDrawer}
              aria-label="Close navigation menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-platinum/25 bg-sapphire-card/60 text-ice hover:border-electric"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-5 flex-1 space-y-1.5">
            {[
              { to: '/', idx: '01', label: 'Home' },
              { to: '/about', idx: '02', label: 'About Us' },
              { to: '/verticals', idx: '03', label: 'Innovation Verticals' },
              { to: '/people', idx: '04', label: 'People & Expertise' },
              { to: '/research', idx: '05', label: 'Research & Impact' },
              { to: '/incubation', idx: '06', label: 'Startup Incubation' },
              { to: '/training', idx: '07', label: 'Training Programmes' },
              { to: '/partnerships', idx: '08', label: 'Partnerships' },
              { to: '/news-events', idx: '09', label: 'News & Events' },
              { to: '/contact', idx: '10', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMobileDrawer}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-3 font-sans text-sm font-medium transition-colors ${
                    isActive
                      ? 'border border-electric/50 bg-electric/20 text-ice font-semibold'
                      : 'text-platinum hover:bg-sapphire/50 hover:text-ice'
                  }`
                }
              >
                <span className="w-6 font-display text-[11px] font-bold tracking-widest text-electric-glow">
                  {item.idx}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-platinum/15 pt-5">
            <CtaButton
              to="/partnerships#collaborate-form"
              variant="electric"
              onClick={closeMobileDrawer}
              className="w-full px-4 py-3 text-sm font-bold"
            >
              <span>Collaborate With Us</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </CtaButton>
          </div>
        </div>
      </dialog>
    </>
  );
}
