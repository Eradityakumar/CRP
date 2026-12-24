import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  FlaskConical,
  GraduationCap,
  Handshake,
  MapPin,
  Pause,
  Play,
  Rocket,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import {
  EventItem,
  InnovationVertical,
  NewsItem,
  Partner,
  TeamMember,
  TrainingProgramme,
  WebsiteSettings,
} from '../types';
import { SeoHead } from '../components/SeoHead';
import { SectionHeader } from '../components/SectionHeader';
import {
  ImageParallaxFrame,
  ImageReveal,
  KineticBackdropText,
  KineticHeading,
  MotionReveal,
  ParallaxLayer,
  ScrollDepthBand,
} from '../components/MotionReveal';
import { StackingCards } from '../components/StackingCards';
import { DemoBadge } from '../components/DemoBadge';
import { CardSkeleton } from '../components/Skeletons';
import { CtaButton } from '../components/CtaButton';
import { SpotlightCard } from '../components/SpotlightCard';
import { InnovationEcosystem } from '../components/InnovationEcosystem';
import { ResearchHorizontalTrack, ResearchTrackCard } from '../components/ResearchHorizontalTrack';
import { ImpactStatisticsBand } from '../components/ImpactStatisticsBand';

const HeroScene3D = lazy(() =>
  import('../components/HeroScene3D').then((m) => ({ default: m.HeroScene3D }))
);

interface HomeBundle {
  settings: WebsiteSettings;
  verticals: InnovationVertical[];
  featuredPeople: TeamMember[];
  highlights: {
    projects: {
      id: string;
      slug: string;
      title: string;
      summary: string;
      category: string;
      year: number;
      projectStatus: string;
      researchersText: string;
      clientName?: string | null;
      isDemo: boolean;
    }[];
    patents: {
      id: string;
      slug: string;
      title: string;
      summary: string;
      inventorsText: string;
      patentStatus: string;
      filingYear: number;
      domain: string;
      isDemo: boolean;
    }[];
    publications: {
      id: string;
      slug: string;
      title: string;
      abstract: string;
      authorsText: string;
      journalOrConference: string;
      year: number;
      impactFactor?: string | null;
      isDemo: boolean;
    }[];
    startups: {
      id: string;
      slug: string;
      name: string;
      tagline: string;
      domain: string;
      stage: string;
      foundedYear: number;
      foundersText: string;
      isDemo: boolean;
    }[];
  };
  programmes: TrainingProgramme[];
  news: NewsItem[];
  events: EventItem[];
  partners: Partner[];
}

export function HomePage() {
  const { settings: layoutSettings } = useOutletContext<{ settings?: WebsiteSettings }>();
  const { data, isLoading } = useQuery({
    queryKey: ['public-home-bundle'],
    queryFn: () => apiRequest<HomeBundle>('/public/home'),
  });

  const [activeTimelineIdx, setActiveTimelineIdx] = useState(0);
  const [peopleFilter, setPeopleFilter] = useState<'ALL' | 'LEADERSHIP' | 'IAB' | 'FACULTY'>('ALL');
  const [expandedPersonId, setExpandedPersonId] = useState<string | null>(null);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const peopleRef = useRef<HTMLElement>(null);
  const partnersRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);
  const heroBgOpacity = useTransform(scrollYProgress, [0, 0.92], [1, 0.55]);
  const heroTextOpacity = useTransform(scrollYProgress, [0, 0.78], [1, 0.1]);
  const heroTextScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.92]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, -76]);
  const heroGeoRightY = useTransform(scrollYProgress, [0, 1], [0, -108]);
  const heroGeoLeftY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const heroGeoRotate = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const heroContainerScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  const { scrollYProgress: aboutProgress } = useScroll({
    target: aboutRef,
    offset: ['start end', 'end start'],
  });
  const aboutBgColor = useTransform(
    aboutProgress,
    [0, 0.14, 0.36, 0.72, 0.9, 1],
    ['#241C18', '#DECDB9', '#FAF6EF', '#FAF6EF', '#DECDB9', '#241C18']
  );

  const { scrollYProgress: peopleProgress } = useScroll({
    target: peopleRef,
    offset: ['start end', 'end start'],
  });
  const peopleBgColor = useTransform(
    peopleProgress,
    [0, 0.12, 0.35, 0.75, 0.9, 1],
    ['#241C18', '#DECDB9', '#FAF6EF', '#FAF6EF', '#DECDB9', '#241C18']
  );

  const { scrollYProgress: partnersProgress } = useScroll({
    target: partnersRef,
    offset: ['start end', 'end start'],
  });
  const partnersBgColor = useTransform(
    partnersProgress,
    [0, 0.12, 0.32, 0.76, 0.92, 1],
    ['#241C18', '#DECDB9', '#FAF6EF', '#FAF6EF', '#EFE3D2', '#241C18']
  );

  const settings = data?.settings || layoutSettings;
  const verticals = data?.verticals || [];

  const stats = settings?.impactStatsJson || [
    { label: 'Innovation Verticals', value: '6', note: 'Core operational pillars', verified: true },
    { label: 'Legal Structure', value: 'Section 8', note: 'Subject to client verification', verified: true },
    { label: 'Academic Partner', value: 'CIT', note: 'Cambridge Institute of Technology', verified: true },
    { label: 'Year of Establishment', value: '2026', note: 'Foundational cohort year', verified: true },
  ];

  const roadmap = settings?.aboutRoadmapJson || [
    {
      phase: 'Phase I',
      period: '2026',
      title: 'Foundation & Governance Setup',
      milestones: [
        'Section 8 charter & Industry Advisory Board governance chartering',
        'Applied R&D & prototyping laboratories commissioned at CIT',
        'Launch of initial technical training cohorts & industry outreach desks',
      ],
    },
    {
      phase: 'Phase II',
      period: '2027',
      title: 'Translational Scale & Incubation',
      milestones: [
        'Patent disclosure pipeline & technology transfer office operations',
        'Early deep-tech startup cohorts onboarded to prototyping hubs',
        'Sponsored corporate R&D & multi-year consortium partnerships',
      ],
    },
    {
      phase: 'Phase III',
      period: '2028+',
      title: 'Self-Sustaining Innovation Park',
      milestones: [
        'Revenue-generating technology licences & deployed industrial solutions',
        'National grant & CSR community engineering scale-up',
        'Global academic & enterprise co-innovation corridors',
      ],
    },
  ];

  const horizontalCards = useMemo<ResearchTrackCard[]>(() => {
    const h = data?.highlights;
    if (!h) return [];
    const list: ResearchTrackCard[] = [];

    (h.patents || []).forEach((p) =>
      list.push({
        id: p.id,
        slug: p.slug,
        recordType: 'PATENT',
        categoryLabel: 'Patent Disclosure',
        title: p.title,
        summary: p.summary,
        meta: `Inventors: ${p.inventorsText} · ${p.domain}`,
        year: p.filingYear,
        image: '/images/hero-research-lab.webp',
        isDemo: p.isDemo,
      })
    );
    (h.projects || []).forEach((pr) =>
      list.push({
        id: pr.id,
        slug: pr.slug,
        recordType: pr.category,
        categoryLabel: 'Applied Solution',
        title: pr.title,
        summary: pr.summary,
        meta: `Investigators: ${pr.researchersText} · ${pr.projectStatus}`,
        year: pr.year,
        image: '/images/about-campus-atrium.webp',
        isDemo: pr.isDemo,
      })
    );
    (h.publications || []).forEach((pub) =>
      list.push({
        id: pub.id,
        slug: pub.slug,
        recordType: 'PUBLICATION',
        categoryLabel: 'Publication',
        title: pub.title,
        summary: pub.abstract,
        meta: `${pub.authorsText} · ${pub.journalOrConference}`,
        year: pub.year,
        image: '/images/training-workshop.webp',
        isDemo: pub.isDemo,
      })
    );
    (h.startups || []).forEach((s) =>
      list.push({
        id: s.id,
        slug: s.slug,
        recordType: 'STARTUP',
        categoryLabel: 'Incubated Venture',
        title: s.name,
        summary: s.tagline,
        meta: `${s.domain} · Stage: ${s.stage}`,
        year: s.foundedYear,
        image: '/images/incubation-hub.webp',
        isDemo: s.isDemo,
      })
    );
    return list;
  }, [data?.highlights]);

  const portfolioCounts = useMemo(() => {
    const h = data?.highlights;
    return [
      { name: 'Verticals', count: verticals.length || 6 },
      {
        name: 'Research Outcomes',
        count:
          (h?.patents.length || 0) +
          (h?.projects.length || 0) +
          (h?.publications.length || 0) +
          (h?.startups.length || 0),
      },
      { name: 'Training Tracks', count: data?.programmes.length || 6 },
      { name: 'Featured Leads', count: data?.featuredPeople.length || 0 },
      { name: 'Partners', count: data?.partners.length || 0 },
    ];
  }, [data, verticals.length]);

  const filteredPeople = useMemo(() => {
    const list = data?.featuredPeople || [];
    if (peopleFilter === 'ALL') return list;
    if (peopleFilter === 'LEADERSHIP') {
      return list.filter((p) => p.category === 'DIRECTOR' || p.category === 'DEPARTMENT_HEAD');
    }
    if (peopleFilter === 'IAB') {
      return list.filter((p) => p.category === 'IAB_MEMBER' || p.category === 'INDUSTRY_EXPERT');
    }
    return list.filter((p) => p.category === 'RESEARCH_FACULTY' || p.category === 'MENTOR');
  }, [data?.featuredPeople, peopleFilter]);

  const heroEnter = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <>
      <SeoHead
        title={settings?.seoTitle || 'Cambrian Research Park Foundation (CRPF)'}
        description={
          settings?.seoDescription ||
          'Cambrian Research Park Foundation drives innovation, commercialises intellectual property, nurtures startups, and bridges academia with industry.'
        }
        canonicalPath="/"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'ResearchOrganization',
          name: 'Cambrian Research Park Foundation',
          alternateName: 'CRPF',
          url: window.location.origin,
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Cambridge Institute of Technology Campus',
            addressLocality: 'Bangalore',
            addressRegion: 'Karnataka',
            postalCode: '560036',
            addressCountry: 'IN',
          },
          parentOrganization: {
            '@type': 'CollegeOrUniversity',
            name: 'Cambridge Institute of Technology',
          },
        }}
      />

      {/* ══════════ 01 / FULL-VIEWPORT CINEMATIC 3D HERO ══════════ */}
      <section
        ref={heroRef}
        data-theme="dark"
        className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-sapphire-aurora pt-24 pb-10 text-ice sm:pt-28 sm:pb-12"
      >
        <motion.div
          style={prefersReduced ? undefined : { scale: heroBgScale, opacity: heroBgOpacity }}
          className="pointer-events-none absolute inset-0 origin-center"
          aria-hidden="true"
        >
          <div className="crpf-grain-texture absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,165,114,0.16),transparent_62%),radial-gradient(ellipse_at_bottom_left,rgba(167,139,113,0.13),transparent_58%)]" />
          <div className="bg-cyber-grid-dark crpf-blueprint-drift absolute inset-0 opacity-75" />
        </motion.div>

        {/* Floating Geometric Innovation Elements (outer corners on wide desktop, hidden when stacked) */}
        <motion.div
          style={prefersReduced ? undefined : { y: heroGeoRightY, rotate: heroGeoRotate }}
          className="crpf-float-slow pointer-events-none absolute right-[4%] top-[16%] hidden h-24 w-24 rounded-3xl border border-electric/45 bg-sapphire/40 shadow-electric-glow backdrop-blur-md xl:block"
          aria-hidden="true"
        />
        <motion.div
          style={prefersReduced ? undefined : { y: heroGeoLeftY, rotate: heroGeoRotate }}
          className="crpf-float-slow pointer-events-none absolute left-[4%] top-[24%] hidden h-16 w-16 rounded-2xl border border-prism/45 bg-prism/10 backdrop-blur-md xl:block"
          aria-hidden="true"
        />
        <ParallaxLayer speed={-0.15} blurOnExit className="pointer-events-none absolute -left-24 bottom-12">
          <div className="crpf-ambient-glow h-72 w-72 rounded-full bg-electric/15 blur-[130px]" aria-hidden="true" />
        </ParallaxLayer>
        <ParallaxLayer speed={0.22} blurOnExit className="pointer-events-none absolute -right-20 top-16">
          <div className="crpf-ambient-glow h-72 w-72 rounded-full bg-prism/15 blur-[130px]" aria-hidden="true" />
        </ParallaxLayer>

        {/* Two Dedicated Non-Overlapping Zones: Stacked on <1024px (Mobile/Tablet), Split 7+5 on >=1024px Desktop */}
        <motion.div
          style={prefersReduced ? undefined : { scale: heroContainerScale }}
          className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8"
        >
          {/* Text & CTA Column (strictly separate from 3D sculpture on all viewports) */}
          <motion.div
            style={prefersReduced ? undefined : { opacity: heroTextOpacity, scale: heroTextScale, y: heroTextY }}
            className="relative z-20 min-w-0 w-full rounded-3xl bg-[#241C18]/40 p-1 sm:p-0 lg:col-span-7 lg:bg-transparent"
          >
            <motion.div
              {...heroEnter(0)}
              className="inline-flex max-w-full items-center gap-2 rounded-full border border-electric/45 bg-sapphire-card/85 px-3.5 py-1.5 text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-platinum shadow-electric-glow backdrop-blur-xl sm:px-4 sm:text-[11px] sm:tracking-[0.18em]"
            >
              <Building2 className="h-3.5 w-3.5 shrink-0 text-electric-glow" aria-hidden="true" />
              <span className="whitespace-normal break-words">
                {settings?.heroAffiliationBadge ||
                  'Section 8 Company · Cambridge Institute of Technology'}
              </span>
            </motion.div>

            <motion.div
              initial={prefersReduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 h-px w-20 origin-left bg-gradient-to-r from-gold via-champagne to-transparent sm:mt-6 sm:w-24"
              aria-hidden="true"
            />

            <h1 className="mt-5 font-display text-[clamp(1.95rem,7vw,4.75rem)] font-semibold leading-[1.04] tracking-tight text-ice sm:mt-7">
              {[
                { word: 'Where', cls: '' },
                { word: 'Research', cls: 'crpf-text-electric-shimmer italic font-semibold' },
                { word: 'Meets', cls: '' },
                { word: 'Real-World', cls: '' },
                {
                  word: 'Impact.',
                  cls: 'text-platinum italic underline decoration-electric decoration-1 underline-offset-8',
                },
              ].map((token, idx) => (
                <span key={token.word} className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-1 last:mr-0">
                  <motion.span
                    initial={prefersReduced ? false : { y: '115%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.68,
                      delay: 0.08 + idx * 0.075,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block ${token.cls}`}
                  >
                    {token.word}
                  </motion.span>
                </span>
              ))}
            </h1>

            <div className="mt-5 max-w-2xl space-y-1 text-[clamp(0.95rem,1.4vw,1.125rem)] leading-relaxed text-platinum/95 sm:mt-7">
              {(
                settings?.heroSubheadline ||
                'Cambrian Research Park Foundation drives innovation, commercialises intellectual property, nurtures startups, and bridges academia with industry — fuelling the next generation of solutions.'
              )
                .split(' — ')
                .map((clause, idx, arr) => (
                  <span key={clause} className="block overflow-hidden">
                    <motion.span
                      initial={prefersReduced ? false : { y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.6,
                        delay: 0.28 + idx * 0.1,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="inline-block"
                    >
                      {clause}
                      {idx < arr.length - 1 ? ' —' : ''}
                    </motion.span>
                  </span>
                ))}
            </div>

            {settings?.heroVerificationNote && (
              <motion.p {...heroEnter(0.2)} className="mt-3 text-xs leading-relaxed text-platinum/75">
                * {settings.heroVerificationNote}
              </motion.p>
            )}

            <motion.div {...heroEnter(0.26)} className="mt-7 flex flex-wrap items-center gap-3.5 sm:mt-9 sm:gap-4">
              <CtaButton to="/research" variant="electric" className="min-h-[48px] px-6 py-3 text-xs font-bold sm:min-h-[52px] sm:px-7 sm:py-3.5 sm:text-sm">
                <span>Explore Our Research</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </CtaButton>
              <CtaButton to="/partnerships" variant="glass" className="min-h-[48px] px-6 py-3 text-xs font-semibold sm:min-h-[52px] sm:px-7 sm:py-3.5 sm:text-sm">
                <span>Partner With Us</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </CtaButton>
            </motion.div>
          </motion.div>

          {/* Dedicated Relative 3D Sculpture Slot (stacked BELOW content on Mobile/Tablet, side-by-side right column on Desktop >=1024px) */}
          <div className="relative z-10 mx-auto h-[250px] w-full min-w-0 max-w-[440px] md:h-[340px] md:max-w-[540px] lg:col-span-5 lg:h-[480px] lg:max-w-none xl:h-[540px]">
            <Suspense
              fallback={
                <div
                  className="pointer-events-none mx-auto h-56 w-56 rounded-full bg-electric/20 blur-[90px]"
                  aria-hidden="true"
                />
              }
            >
              <HeroScene3D />
            </Suspense>
          </div>
        </motion.div>

        {/* Subtle Architectural Institutional Ribbon */}
        <div className="relative z-10 mt-14 overflow-hidden border-t border-platinum/15 bg-mocha-deep/75 py-3.5 backdrop-blur-md">
          <div className="crpf-marquee-track items-center gap-8 px-4 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-platinum/85">
            {[
              'Sponsored Research',
              'Deep-Tech Incubation',
              'Technology Transfer',
              'Executive Capacity Building',
              'IP Commercialisation',
              'Academic–Industry Labs',
              'Sponsored Research',
              'Deep-Tech Incubation',
              'Technology Transfer',
              'Executive Capacity Building',
              'IP Commercialisation',
              'Academic–Industry Labs',
            ].map((label, i) => (
              <span key={`${label}-${i}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                <span>{label}</span>
                <span className="text-[9px] text-gold" aria-hidden="true">◆</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ 02 / INTERACTIVE INNOVATION VERTICALS ECOSYSTEM ══════════ */}
      {isLoading && !data ? (
        <section className="bg-midnight py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <CardSkeleton count={3} />
          </div>
        </section>
      ) : (
        <InnovationEcosystem verticals={verticals} />
      )}

      {/* ══════════ 03 / ABOUT CRPF — STICKY EDITORIAL STORYTELLING (SCROLL-LINKED LIGHT TRANSITION) ══════════ */}
      <motion.section
        ref={aboutRef}
        data-theme="ivory"
        style={prefersReduced ? undefined : { backgroundColor: aboutBgColor }}
        className="relative overflow-x-clip bg-ice py-24 text-midnight"
      >
        <div className="bg-cyber-grid-light pointer-events-none absolute inset-0 opacity-75" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-12 opacity-60" aria-hidden="true">
          <KineticBackdropText
            text="TRANSLATIONAL · RESEARCH · VENTURES · EXCELLENCE"
            className="text-[76px] tracking-[0.14em] text-[#604536]/10 sm:text-[128px]"
          />
        </div>

        <ScrollDepthBand className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            indexCode="03"
            eyebrow="Editorial Storytelling"
            title="Bridging Discovery, Enterprise & Venture Scale"
            layout="split"
            subtitle="Translating campus laboratories into real-world commercial technologies and skilled human capital."
            actionSlot={
              <CtaButton to="/about" variant="electric" className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider">
                <span>Full Institutional Profile</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </CtaButton>
            }
          />

          <div className="mt-14 grid items-start gap-12 lg:grid-cols-12">
            {/* Sticky Masked Campus Atrium Storytelling Visual */}
            <div className="lg:sticky lg:top-28 lg:col-span-6">
              <ImageReveal>
                <div data-cursor-view="View" className="crpf-iridescent-card group relative overflow-hidden rounded-3xl border border-ice-border bg-white p-2 shadow-editorial-lg">
                  <ImageParallaxFrame className="rounded-2xl">
                    <img
                      src="/images/about-campus-atrium.webp"
                      srcSet="/images/about-campus-atrium-720w.webp 720w, /images/about-campus-atrium.webp 1248w"
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      alt="Cambrian Research Park Foundation innovation atrium and collaborative academic facility"
                      width={1248}
                      height={832}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </ImageParallaxFrame>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      { icon: FlaskConical, label: 'Research Commercialisation' },
                      { icon: Rocket, label: 'Startup Incubation' },
                      { icon: Handshake, label: 'Industry Partnerships' },
                      { icon: GraduationCap, label: 'Executive Training' },
                    ].map((p) => (
                      <div key={p.label} className="flex items-center gap-2.5 rounded-xl bg-ice p-3 transition-colors hover:bg-ice-alt">
                        <p.icon className="h-4 w-4 shrink-0 text-electric-dark" aria-hidden="true" />
                        <span className="text-xs font-bold text-midnight">{p.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ImageReveal>
            </div>

            {/* Oversized Quote + Interactive Timeline Selector */}
            <div className="lg:col-span-6">
              <MotionReveal direction="right">
                <p className="font-display text-2xl font-bold leading-snug text-midnight sm:text-3xl">
                  “Where rigorous academic engineering meets industry urgency — without sitting idle inside a laboratory.”
                </p>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">
                  {settings?.aboutIntro ||
                    'The Cambrian Research Park Foundation was established to solve a critical gap — brilliant research that never leaves the lab, and industry challenges that never find academic solutions.'}
                </p>

                {/* Interactive Institutional Roadmap Timeline */}
                <div className="mt-8 rounded-2xl border border-ice-border bg-white p-6 shadow-editorial">
                  <div className="flex items-center justify-between border-b border-ice-border pb-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-electric-dark">
                      Interactive Trajectory
                    </span>
                    <div className="flex gap-1.5" role="tablist" aria-label="Institutional roadmap phases">
                      {roadmap.map((phase, idx) => (
                        <button
                          key={phase.phase}
                          type="button"
                          role="tab"
                          aria-selected={activeTimelineIdx === idx}
                          onClick={() => setActiveTimelineIdx(idx)}
                          className={`relative rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
                            activeTimelineIdx === idx
                              ? 'text-ice'
                              : 'bg-ice text-midnight hover:bg-ice-alt'
                          }`}
                        >
                          {activeTimelineIdx === idx && (
                            <motion.span
                              layoutId="roadmap-pill"
                              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-gradient-to-r from-midnight via-sapphire to-prism-dark shadow-sm"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{phase.phase}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {roadmap[activeTimelineIdx] && (
                    <motion.div
                      key={roadmap[activeTimelineIdx].phase}
                      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-lg font-bold text-midnight">
                          {roadmap[activeTimelineIdx].title}
                        </h3>
                        <span className="rounded-full bg-electric/15 px-2.5 py-0.5 text-xs font-bold text-electric-dark">
                          {roadmap[activeTimelineIdx].period}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {roadmap[activeTimelineIdx].milestones.map((m) => (
                          <li key={m} className="flex items-start gap-2 text-xs text-ink-muted">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-dark" aria-hidden="true" />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </div>
              </MotionReveal>
            </div>
          </div>
        </ScrollDepthBand>
      </motion.section>

      {/* ══════════ 04 / RESEARCH & IMPACT HORIZONTAL SCROLL EXPERIENCE ══════════ */}
      <ResearchHorizontalTrack cards={horizontalCards} />

      {/* ══════════ 05 / DYNAMIC VERIFIED IMPACT STATISTICS ══════════ */}
      <ImpactStatisticsBand stats={stats} portfolioCounts={portfolioCounts} />

      {/* ══════════ 06 / PEOPLE & EXPERTISE (MONOCHROME TO COLOR) ══════════ */}
      <motion.section
        ref={peopleRef}
        data-theme="ivory"
        style={prefersReduced ? undefined : { backgroundColor: peopleBgColor }}
        className="bg-ice py-24 text-midnight"
      >
        <ScrollDepthBand className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            indexCode="06"
            eyebrow="People & Expertise"
            title="Research Leadership & Advisory Council"
            layout="split"
            subtitle="Multidisciplinary academic leads, consultancy heads, and Industry Advisory Board mentors."
            actionSlot={
              <Link to="/people" className="crpf-link-underline text-sm font-semibold text-sapphire hover:text-electric">
                <span>Explore Full Directory</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {/* Interactive Expertise Category Filter Pills */}
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter featured researchers">
            {[
              { id: 'ALL', label: 'All Profiles' },
              { id: 'LEADERSHIP', label: 'Leadership & Heads' },
              { id: 'IAB', label: 'Industry Advisory Board' },
              { id: 'FACULTY', label: 'Research Faculty & Mentors' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={peopleFilter === tab.id}
                onClick={() => setPeopleFilter(tab.id as typeof peopleFilter)}
                className={`relative rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  peopleFilter === tab.id
                    ? 'text-ice'
                    : 'border border-ice-border bg-white text-sapphire hover:border-electric/60'
                }`}
              >
                {peopleFilter === tab.id && (
                  <motion.span
                    layoutId="people-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-midnight via-sapphire to-prism-dark shadow-editorial"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredPeople.map((person, idx) => {
              const isExpanded = expandedPersonId === person.id;
              return (
                <MotionReveal key={person.id} delay={idx * 0.04} className="h-full">
                  <SpotlightCard
                    tilt
                    variant="light"
                    data-cursor="Profile"
                    className="group h-full overflow-hidden"
                  >
                    <div data-cursor-view="View" className="relative h-56 overflow-hidden bg-sapphire-deep">
                      {person.photo?.url ? (
                        <img
                          src={resolveMediaUrl(person.photo.url) || ''}
                          alt={person.photo.altText || person.fullName}
                          loading="lazy"
                          className="crpf-portrait-mono h-full w-full object-cover group-hover:scale-105"
                        />
                      ) : (
                        <div className="crpf-portrait-mono flex h-full w-full items-center justify-center bg-gradient-to-br from-midnight via-sapphire to-electric/40">
                          <UserCheck className="h-16 w-16 text-platinum/65 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full border border-platinum/25 bg-midnight/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-platinum backdrop-blur-md">
                        {person.category.replace(/_/g, ' ')}
                      </span>
                      <span className="absolute right-3 top-3 rounded-full border border-gold/40 bg-midnight/80 px-2.5 py-0.5 font-display text-[11px] font-semibold italic text-champagne backdrop-blur-md">
                        No. 0{idx + 1}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      {person.isDemo && (
                        <div className="mb-2">
                          <DemoBadge label="Sample Slot" />
                        </div>
                      )}
                      <h3 className="font-display text-xl font-bold text-midnight">{person.fullName}</h3>
                      <p className="mt-0.5 text-xs font-bold text-electric-dark">{person.designation}</p>
                      <p className="mt-1 text-xs text-ink-muted">{person.department}</p>

                      {isExpanded && (
                        <motion.p
                          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22 }}
                          className="mt-3 border-t border-ice-border pt-3 text-xs leading-relaxed text-ink-muted"
                        >
                          {person.bio}
                        </motion.p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-1">
                        {(person.expertiseJson || []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-ice-border bg-ice px-2.5 py-0.5 text-[10px] font-semibold text-sapphire"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto flex items-center justify-between border-t border-ice-border pt-4">
                        <button
                          type="button"
                          onClick={() => setExpandedPersonId(isExpanded ? null : person.id)}
                          className="text-xs font-semibold text-sapphire hover:text-electric"
                        >
                          {isExpanded ? 'Hide Bio −' : 'Quick Bio +'}
                        </button>
                        <Link
                          to={`/people/${person.slug}`}
                          className="crpf-link-underline text-xs font-bold text-electric-dark hover:text-midnight"
                        >
                          <span>Full Profile</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </MotionReveal>
              );
            })}
          </div>
        </ScrollDepthBand>
      </motion.section>

      {/* ══════════ 07 / TRAINING PROGRAMMES — ASYMMETRIC BENTO GRID ══════════ */}
      <section data-theme="dark" className="relative overflow-hidden border-y border-platinum/15 bg-midnight py-24 text-ice">
        <div className="crpf-grain-texture pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />

        <ScrollDepthBand className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            theme="dark"
            indexCode="07"
            eyebrow="Capacity Building"
            title="Executive & Technical Training Bento"
            layout="split"
            subtitle="Asymmetric modular discovery across AI, Cloud, Cybersecurity, Embedded IoT, Sustainability & IP."
            actionSlot={
              <Link to="/training" className="crpf-link-underline text-sm font-semibold text-platinum hover:text-ice">
                <span>View All Programmes</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            {(data?.programmes || []).map((prog, idx) => {
              // Varied asymmetric bento col/row spans (not identical rectangular cards)
              const spanClass =
                idx === 0
                  ? 'lg:col-span-6 lg:row-span-2'
                  : idx === 1 || idx === 2
                    ? 'lg:col-span-3'
                    : idx === 3
                      ? 'lg:col-span-6'
                      : idx === 4
                        ? 'lg:col-span-7'
                        : 'lg:col-span-5';

              const isDarkTile = idx % 3 === 0;
              const isChampagneTile = idx === 1 || idx === 4;

              return (
                <MotionReveal key={prog.id} delay={idx * 0.04} className={`${spanClass} h-full`}>
                  <SpotlightCard
                    tilt
                    variant={isDarkTile ? 'glass-dark' : isChampagneTile ? 'sage' : 'light'}
                    data-cursor="Syllabus"
                    className={`group relative h-full overflow-hidden p-7 ${
                      isDarkTile
                        ? 'border-platinum/20 text-ice'
                        : isChampagneTile
                          ? 'border-gold/40 bg-gradient-to-br from-[#F3EADF] to-[#DECDB9]/85 text-midnight'
                          : 'border-ice-border bg-white text-midnight'
                    }`}
                  >
                    {idx === 0 && (
                      <ImageParallaxFrame className="mb-5 rounded-2xl border border-platinum/15">
                        <img
                          src="/images/training-workshop.webp"
                          alt={prog.title}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </ImageParallaxFrame>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                          isDarkTile
                            ? 'border-electric/45 bg-sapphire/80 text-electric-glow'
                            : 'border-sapphire/25 bg-ice px-3 py-1 text-sapphire'
                        }`}
                      >
                        0{idx + 1} · {prog.duration}
                      </span>
                      {prog.isRegistrationOpen ? (
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[10px] font-bold ${
                            isDarkTile
                              ? 'border-electric-glow/40 bg-electric/25 text-ice'
                              : 'border-sapphire/30 bg-midnight text-ice'
                          }`}
                        >
                          {prog.isDemo ? 'Open (Sample)' : 'Registration Open'}
                        </span>
                      ) : (
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[10px] font-semibold ${
                            isDarkTile
                              ? 'border-platinum/20 bg-midnight/70 text-platinum/75'
                              : 'border-ice-border bg-ice/80 text-sapphire'
                          }`}
                        >
                          Schedule Pending
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-4 font-display font-bold transition-colors ${
                        idx === 0 ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                      } ${
                        isDarkTile
                          ? 'text-ice group-hover:text-electric-glow'
                          : 'text-midnight group-hover:text-sapphire'
                      }`}
                    >
                      {prog.title}
                    </h3>
                    <p
                      className={`mt-2.5 flex-1 text-sm leading-relaxed ${
                        isDarkTile ? 'text-platinum/85' : 'text-sapphire'
                      }`}
                    >
                      {prog.overview}
                    </p>

                    <div
                      className={`mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                        isDarkTile ? 'border-platinum/15' : 'border-sapphire/15'
                      }`}
                    >
                      <Link
                        to={`/training/${prog.slug}`}
                        className={`crpf-link-underline text-xs font-bold uppercase tracking-wider ${
                          isDarkTile
                            ? 'text-ice hover:text-electric-glow'
                            : 'text-midnight hover:text-sapphire'
                        }`}
                      >
                        <span>View Programme</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {prog.isRegistrationOpen && (
                        <CtaButton
                          to={`/training/${prog.slug}`}
                          variant={isDarkTile ? 'electric' : 'navy'}
                          className="px-4 py-1.5 text-xs font-bold"
                        >
                          Register Now
                        </CtaButton>
                      )}
                    </div>
                  </SpotlightCard>
                </MotionReveal>
              );
            })}
          </div>
        </ScrollDepthBand>
      </section>

      {/* ══════════ 08 / STARTUP INCUBATION FEATURE — STICKY STACKING STUDIO ══════════ */}
      <section data-theme="dark" className="relative overflow-x-clip bg-sapphire-aurora py-24 text-ice">
        <div className="crpf-grain-texture pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bg-cyber-grid-dark pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-10 opacity-45" aria-hidden="true">
          <KineticBackdropText
            text="VENTURE · INCUBATION · PROTOTYPING · CAPITAL"
            className="text-[72px] tracking-[0.14em] text-[#DECDB9]/10 sm:text-[120px]"
          />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:sticky lg:top-28 lg:col-span-6">
            <SectionHeader
              theme="dark"
              indexCode="08"
              eyebrow="Startup Incubation"
              title="From Prototype to Funded Deep-Tech Venture"
              subtitle="Dedicated pre-incubation workspaces, CIT laboratory access, faculty mentorship, and patent strategy."
            />
            <KineticHeading as="h3" className="mt-4 font-display text-lg italic text-champagne">
              Six coordinated translational support rails →
            </KineticHeading>
            <div className="mt-7">
              <ImageReveal>
                <SpotlightCard
                  tilt
                  variant="glass-dark"
                  data-cursor-view="View"
                  className="group overflow-hidden border-electric/35"
                >
                  <img
                    src="/images/incubation-hub.webp"
                    srcSet="/images/incubation-hub-720w.webp 720w, /images/incubation-hub.webp 1248w"
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    alt="Founders and engineers collaborating at the CRPF hardware and deep-tech incubation hub"
                    width={1248}
                    height={832}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </SpotlightCard>
              </ImageReveal>
            </div>
            <div className="mt-7">
              <CtaButton to="/incubation" variant="electric" className="px-6 py-3 text-sm font-bold">
                <span>Apply for Startup Incubation</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </CtaButton>
            </div>
          </div>

          <div className="lg:col-span-6">
            <StackingCards
              items={[
                {
                  id: 'pre-incubation',
                  indexLabel: '01',
                  eyebrow: 'Validation & Cohorts',
                  title: 'Pre-Incubation Clinics',
                  description:
                    'Structured problem validation, customer discovery sprints, and TRL readiness benchmarking for academic founders.',
                  highlight: 'Stage 01',
                  tone: 'espresso',
                  to: '/incubation',
                  linkLabel: 'View Cohort Support',
                },
                {
                  id: 'mentorship',
                  indexLabel: '02',
                  eyebrow: 'Advisory Council',
                  title: 'Faculty & IAB Mentorship',
                  description:
                    'Direct domain pairing with CIT principal investigators and senior Industry Advisory Board executives.',
                  highlight: 'Stage 02',
                  tone: 'mocha',
                  to: '/people',
                  linkLabel: 'Meet Our Mentors',
                },
                {
                  id: 'lab-access',
                  indexLabel: '03',
                  eyebrow: 'Infrastructure',
                  title: 'CIT Laboratory & Prototyping Access',
                  description:
                    'Instrumentation benches, clean hardware fabrication, embedded IoT rigs, and GPU cluster scheduling.',
                  highlight: 'Stage 03',
                  tone: 'bronze',
                  to: '/verticals',
                  linkLabel: 'Explore Facilities',
                },
                {
                  id: 'ip-strategy',
                  indexLabel: '04',
                  eyebrow: 'Protection & Licensing',
                  title: 'Patent, IP & Grant Readiness',
                  description:
                    'Prior-art freedom-to-operate reviews, provisional filing clinics, corporate venture introductions, and seed readiness.',
                  highlight: 'Stage 04',
                  tone: 'champagne',
                  to: '/incubation#apply',
                  linkLabel: 'Apply With Pitch Deck',
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* ══════════ 09 / INDUSTRY PARTNERS MARQUEE & NEWS FEED (LIGHT PEARL) ══════════ */}
      <motion.section
        ref={partnersRef}
        data-theme="ivory"
        style={prefersReduced ? undefined : { backgroundColor: partnersBgColor }}
        className="bg-ice py-24 text-midnight"
      >
        <ScrollDepthBand className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Partner Logo Marquee with WCAG 2.2.2 Pause/Play Control */}
          <div className="border-b border-ice-border pb-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric-dark">
                  09 / Academic &amp; Industry Partnerships
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-midnight sm:text-4xl">
                  Collaborative Ecosystem Network
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMarqueePaused((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ice-border bg-white px-3.5 py-1.5 text-xs font-semibold text-sapphire shadow-sm hover:border-electric"
                >
                  {marqueePaused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-electric" aria-hidden="true" />
                      <span>Play Marquee</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-electric" aria-hidden="true" />
                      <span>Pause Marquee</span>
                    </>
                  )}
                </button>
                <CtaButton to="/partnerships#collaborate-form" variant="electric" className="px-5 py-2.5 text-xs font-bold">
                  <span>Partner With CRPF</span>
                </CtaButton>
              </div>
            </div>

            <div className="mt-8 overflow-hidden rounded-2xl border border-ice-border bg-white py-6 shadow-editorial">
              <div
                data-paused={marqueePaused}
                className="crpf-marquee-track items-center gap-6 px-4"
              >
                {[...(data?.partners || []), ...(data?.partners || [])].map((partner, idx) => (
                  <div
                    key={`${partner.id}-${idx}`}
                    className="flex min-w-[210px] items-center gap-3 rounded-xl border border-ice-border bg-ice/70 px-5 py-3"
                  >
                    {partner.logo?.url ? (
                      <img
                        src={resolveMediaUrl(partner.logo.url) || ''}
                        alt={partner.name}
                        loading="lazy"
                        className="h-9 w-9 object-contain"
                      />
                    ) : (
                      <Handshake className="h-5 w-5 shrink-0 text-electric" aria-hidden="true" />
                    )}
                    <div>
                      <span className="block text-xs font-bold text-midnight">{partner.name}</span>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                        {partner.isDemo ? 'Reserved Slot' : partner.partnerType.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* News & Upcoming Events Split */}
          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeader indexCode="10" eyebrow="Announcements" title="Latest Institutional News" />
              <div className="mt-8 space-y-4">
                {(data?.news || []).map((item, idx) => (
                  <MotionReveal key={item.id} delay={idx * 0.05}>
                    <SpotlightCard variant="light" className="group p-6">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="font-bold uppercase tracking-wider text-electric-dark">{item.category}</span>
                        {item.publishedAt && (
                          <>
                            <span>·</span>
                            <time dateTime={item.publishedAt}>
                              {new Date(item.publishedAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </time>
                          </>
                        )}
                        {item.isDemo && <DemoBadge label="Sample" />}
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-midnight">{item.title}</h3>
                      <p className="mt-1.5 text-sm text-ink-muted">{item.summary}</p>
                      <div className="mt-3">
                        <Link
                          to={`/news-events/news/${item.slug}`}
                          className="crpf-link-underline text-xs font-bold uppercase tracking-wider text-electric-dark hover:text-midnight"
                        >
                          <span>Read Announcement</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </SpotlightCard>
                  </MotionReveal>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <SectionHeader indexCode="11" eyebrow="Calendar" title="Upcoming Symposia" />
              <div className="mt-8 space-y-4">
                {(data?.events || []).map((evt, idx) => (
                  <MotionReveal key={evt.id} delay={idx * 0.05}>
                    <SpotlightCard variant="sage" className="group p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-electric-dark">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {new Date(evt.startDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        {evt.isDemo && <DemoBadge label="Sample" />}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-midnight">{evt.title}</h3>
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
                        <MapPin className="h-3.5 w-3.5 text-electric" aria-hidden="true" />
                        <span>{evt.venue}</span>
                      </p>
                      <div className="mt-3">
                        <Link
                          to={`/news-events/events/${evt.slug}`}
                          className="crpf-link-underline text-xs font-bold text-electric-dark hover:text-midnight"
                        >
                          <span>Event Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </SpotlightCard>
                  </MotionReveal>
                ))}
              </div>
            </div>
          </div>

          {/* Instant Consultation Strip */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-electric/25 bg-sapphire p-8 text-ice shadow-editorial-lg sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-electric-glow">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Direct Institutional Desk</span>
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Ready to Sponsor a Project or Onboard a Cohort?
              </h3>
            </div>
            <div className="flex flex-wrap gap-3">
              <CtaButton to="/partnerships#collaborate-form" variant="electric" className="px-6 py-3 text-xs font-bold uppercase tracking-wider">
                <span>Collaborate With Us</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </CtaButton>
              <CtaButton to="/contact" variant="glass" className="px-5 py-3 text-xs font-semibold">
                <span>Contact Desk</span>
              </CtaButton>
            </div>
          </div>
        </ScrollDepthBand>
      </motion.section>
    </>
  );
}
