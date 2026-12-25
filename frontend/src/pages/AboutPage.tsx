import { useOutletContext } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Compass, Eye, Landmark, ShieldCheck } from 'lucide-react';
import { WebsiteSettings } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { SectionHeader } from '../components/SectionHeader';
import { ImageReveal, KineticHeading, MotionReveal } from '../components/MotionReveal';
import { StackingCards } from '../components/StackingCards';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

export function AboutPage() {
  const { settings } = useOutletContext<{ settings?: WebsiteSettings }>();

  const objectives = settings?.aboutObjectivesJson || [];
  const governance = settings?.aboutGovernanceJson || [];
  const roadmap = settings?.aboutRoadmapJson || [];

  return (
    <>
      <SeoHead
        title="About Us | Cambrian Research Park Foundation"
        description="Institutional overview, vision, mission, governance structure, Industry Advisory Board, roadmap, and Cambridge Institute of Technology association."
        canonicalPath="/about"
      />

      <PageHeroBand
        indexCode="01"
        eyebrow="About the Foundation"
        title={
          <>
            Bridging Knowledge, <span className="crpf-text-electric-shimmer font-bold">Research</span> &amp;{' '}
            <span className="crpf-text-electric-shimmer font-bold">Real-World Enterprise</span>
          </>
        }
        description={settings?.aboutIntro}
        rightSlot={
          <div className="divide-y divide-platinum/15 overflow-hidden rounded-2xl border border-platinum/20 bg-sapphire-card/85 shadow-editorial-lg backdrop-blur-xl">
            {[
              { k: 'Legal Entity', v: 'Section 8 Not-for-Profit' },
              { k: 'Academic Parent', v: 'Cambridge Institute of Technology' },
              { k: 'Operational Scope', v: '6 Innovation Verticals' },
              { k: 'Campus Location', v: 'Bangalore, Karnataka' },
            ].map((row) => (
              <div key={row.k} className="flex items-center justify-between gap-4 px-5 py-4 text-xs">
                <span className="font-bold uppercase tracking-wider text-electric-glow">{row.k}</span>
                <span className="text-right font-semibold text-ice">{row.v}</span>
              </div>
            ))}
          </div>
        }
      />

      {/* Vision & Mission Swiss Split */}
      <section data-theme="ivory" className="crpf-view-reveal bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="crpf-swiss-grid overflow-hidden rounded-xl lg:grid-cols-2 shadow-editorial">
            <MotionReveal className="crpf-swiss-cell group p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne-dark">
                  01 · Strategic Horizon
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-champagne/40 bg-forest text-champagne-light transition-transform duration-300 group-hover:scale-110">
                  <Eye className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h2 className="mt-5 font-serif text-3xl font-semibold text-forest">Our Vision</h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">{settings?.aboutVision}</p>
            </MotionReveal>

            <MotionReveal delay={0.06} className="crpf-swiss-cell group p-8 sm:p-10">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-muted">
                  02 · Operational Purpose
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-champagne/40 bg-emerald-muted text-ivory transition-transform duration-300 group-hover:scale-110">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
              <h2 className="mt-5 font-serif text-3xl font-semibold text-forest">Our Mission</h2>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">{settings?.aboutMission}</p>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Core Objectives: Sticky Left Anchor + Sticky Stacking Pillar Folios */}
      <section data-theme="ivory" className="crpf-view-reveal overflow-x-clip border-y border-sage-border bg-ivory-alt py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <SectionHeader
              indexCode="02"
              eyebrow="Foundation Objectives"
              title="Four Pillars of Institutional Impact"
              subtitle="Designed to convert campus intellectual capital into commercial solutions, ventures, and skilled human capital."
            />
            <KineticHeading as="h3" className="mt-6 font-display text-2xl font-semibold text-[#0068BE]">
              Scroll through each mandate folio →
            </KineticHeading>
          </div>

          <div className="lg:col-span-7">
            <StackingCards
              items={objectives.map((obj, idx) => ({
                id: obj.title,
                indexLabel: `0${idx + 1}`,
                eyebrow: 'Institutional Mandate',
                title: obj.title,
                description: obj.description,
                highlight: idx % 2 === 0 ? 'Section 8 Charter' : 'CIT Synergy',
                tone: (['ivory', 'champagne', 'bronze', 'mocha'] as const)[idx % 4],
              }))}
            />
          </div>
        </div>
      </section>

      {/* Governance & Organisational Structure */}
      <section data-theme="ivory" className="crpf-view-reveal bg-ivory py-16 text-midnight">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            indexCode="03"
            eyebrow="Governance & IAB"
            title="Organisational Structure & Advisory Oversight"
            layout="split"
            subtitle="Transparent academic-industry governance ensuring fiduciary discipline, research rigour, and commercial relevance."
          />

          <div className="crpf-swiss-grid mt-10 lg:grid-cols-3 rounded-xl overflow-hidden shadow-editorial">
            {governance.map((tier, idx) => (
              <MotionReveal key={tier.name} delay={idx * 0.06} className="crpf-swiss-cell group p-7">
                <div className="flex items-center justify-between border-b border-sage-border pb-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-champagne/40 bg-forest text-champagne-light transition-transform duration-300 group-hover:scale-110">
                    {idx === 0 ? (
                      <Landmark className="h-4 w-4" aria-hidden="true" />
                    ) : idx === 1 ? (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-muted">
                    Tier 0{idx + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-sans text-xl font-bold text-forest">{tier.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-champagne-dark">
                  {tier.role}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{tier.description}</p>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Roadmap Timeline */}
      <section data-theme="dark" className="relative overflow-hidden bg-forest py-16 text-ivory">
        <div className="bg-blueprint-grid-dark crpf-blueprint-drift absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            theme="dark"
            indexCode="04"
            eyebrow="Strategic Trajectory"
            title="Institutional Roadmap"
            layout="split"
            subtitle="A phased execution model from foundational infrastructure to self-sustaining research commercialisation."
          />

          <div className="crpf-swiss-grid-dark mt-10 lg:grid-cols-3 rounded-xl overflow-hidden shadow-editorial-lg">
            {roadmap.map((phase, idx) => (
              <MotionReveal key={phase.phase} delay={idx * 0.07} className="bg-forest-deep/85 p-7 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-champagne/20 pb-4">
                  <span className="rounded border border-champagne/40 bg-champagne/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-champagne-light">
                    {phase.phase}
                  </span>
                  <span className="text-xs font-semibold text-sage/85">{phase.period}</span>
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-ivory">{phase.title}</h3>
                <ul className="mt-5 space-y-3">
                  {phase.milestones.map((m) => (
                    <li key={m} className="flex items-start gap-2.5 text-sm text-ivory/90">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-champagne-light" aria-hidden="true" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Cambridge Institute of Technology Association */}
      <section data-theme="ivory" className="bg-sage py-16 text-midnight">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <MotionReveal className="lg:col-span-7">
            <SectionHeader
              indexCode="05"
              eyebrow="Academic Foundation"
              title="Cambridge Institute of Technology Association"
            />
            <p className="mt-5 text-base leading-relaxed text-ink-muted">
              {settings?.aboutCitAssociation}
            </p>
            <p className="mt-4 text-sm text-ink-muted">
              * {settings?.heroVerificationNote || 'Legal incorporation details and institutional metrics remain subject to client verification.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <CtaButton to="/verticals" variant="navy" className="px-5 py-2.5 text-sm font-semibold">
                <span>Explore Six Verticals</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </CtaButton>
              <CtaButton to="/people" variant="outline" className="px-5 py-2.5 text-sm font-semibold">
                <span>Meet Faculty &amp; Advisors</span>
              </CtaButton>
            </div>
          </MotionReveal>
          <div className="lg:col-span-5">
            <ImageReveal delay={0.1}>
              <SpotlightCard variant="light" className="group overflow-hidden border-champagne/45">
                <div className="overflow-hidden">
                  <img
                    src="/images/about-campus-atrium.webp"
                    alt="Cambridge Institute of Technology and CRPF campus collaboration facility"
                    width={1248}
                    height={832}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              </SpotlightCard>
            </ImageReveal>
          </div>
        </div>
      </section>
    </>
  );
}
