import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, ShieldCheck, Target, Users } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { InnovationVertical, TeamMember } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { VerticalIcon } from '../components/VerticalIcon';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal, MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

interface VerticalDetailResponse extends InnovationVertical {
  researchProjects: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    year: number;
    projectStatus: string;
    researchersText: string;
    isDemo: boolean;
  }[];
  relatedExperts: TeamMember[];
}

export function VerticalDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: vertical, isLoading, isError } = useQuery({
    queryKey: ['public-vertical-detail', slug],
    queryFn: () => apiRequest<VerticalDetailResponse>(`/public/verticals/${slug}`),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !vertical) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-forest">Innovation Vertical Not Found</h1>
        <p className="mt-3 text-sm text-ink-muted">
          The requested vertical could not be located or has been unpublished.
        </p>
        <Link to="/verticals" className="crpf-link-underline mt-6 text-sm font-semibold text-champagne-dark">
          ← Back to All Verticals
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${vertical.title} | CRPF Innovation Verticals`}
        description={vertical.shortDescription}
        canonicalPath={`/verticals/${vertical.slug}`}
      />

      <PageHeroBand
        theme="dark"
        indexCode="Vertical Dossier"
        eyebrow="Innovation Capability"
        topBreadcrumb={
          <Link
            to="/verticals"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>All Innovation Verticals</span>
          </Link>
        }
        title={
          <span className="inline-flex flex-wrap items-center gap-4">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-electric/50 bg-sapphire-card text-electric-glow shadow-sapphire">
              <VerticalIcon name={vertical.iconName} className="h-6 w-6" />
            </span>
            <span>{vertical.title}</span>
          </span>
        }
        description={vertical.fullDescription}
        bottomSlot={
          <div className="flex flex-wrap gap-4">
            <CtaButton to="/partnerships#collaborate-form" variant="electric" className="px-5 py-3 text-sm font-bold">
              <span>Collaborate on This Vertical</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </CtaButton>
            <CtaButton to="/contact" variant="glass" className="px-5 py-3 text-sm font-semibold">
              <span>Submit General Enquiry</span>
            </CtaButton>
          </div>
        }
        rightSlot={
          <ImageReveal delay={0.1}>
            <SpotlightCard variant="glass-dark" className="group overflow-hidden border-champagne/45">
              <div className="overflow-hidden">
                <img
                  src={resolveMediaUrl(vertical.heroImage?.url) || '/images/hero-research-lab.webp'}
                  alt={vertical.heroImage?.altText || vertical.title}
                  width={1344}
                  height={756}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            </SpotlightCard>
          </ImageReveal>
        }
      />

      {/* Objectives, Services, Capabilities, Benefits Swiss 2x2 Matrix */}
      <section className="crpf-view-reveal bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="crpf-swiss-grid overflow-hidden rounded-xl md:grid-cols-2 shadow-editorial">
            <MotionReveal className="crpf-swiss-cell p-8">
              <div className="flex items-center justify-between border-b border-sage-border pb-4 text-forest">
                <h2 className="font-serif text-2xl font-semibold">Core Objectives</h2>
                <Target className="h-5 w-5 text-emerald-muted" aria-hidden="true" />
              </div>
              <ul className="mt-5 space-y-3">
                {(vertical.objectivesJson || []).map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm text-forest">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-muted" aria-hidden="true" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>

            <MotionReveal delay={0.05} className="crpf-swiss-cell p-8">
              <div className="flex items-center justify-between border-b border-sage-border pb-4 text-forest">
                <h2 className="font-serif text-2xl font-semibold">Services Offered</h2>
                <Layers className="h-5 w-5 text-champagne-dark" aria-hidden="true" />
              </div>
              <ul className="mt-5 space-y-3">
                {(vertical.servicesJson || []).map((srv) => (
                  <li key={srv} className="flex items-start gap-2.5 text-sm text-forest">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-champagne-dark" aria-hidden="true" />
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>

            <MotionReveal delay={0.08} className="crpf-swiss-cell p-8">
              <div className="flex items-center justify-between border-b border-sage-border pb-4 text-forest">
                <h2 className="font-serif text-2xl font-semibold">Research Capabilities</h2>
                <ShieldCheck className="h-5 w-5 text-emerald-muted" aria-hidden="true" />
              </div>
              <ul className="mt-5 space-y-3">
                {(vertical.capabilitiesJson || []).map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-muted" aria-hidden="true" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>

            <MotionReveal delay={0.12} className="crpf-swiss-cell p-8">
              <div className="flex items-center justify-between border-b border-sage-border pb-4 text-forest">
                <h2 className="font-serif text-2xl font-semibold">Benefits for Stakeholders</h2>
                <Users className="h-5 w-5 text-forest" aria-hidden="true" />
              </div>
              <ul className="mt-5 space-y-3">
                {(vertical.stakeholderBenefitsJson || []).map((ben) => (
                  <li key={ben} className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* Related Projects & Relevant Experts */}
      <section className="border-t border-sage-border bg-ivory-alt py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {vertical.researchProjects?.length > 0 && (
            <div className="mb-14">
              <h2 className="font-serif text-3xl font-semibold text-forest">Related Research &amp; Initiatives</h2>
              <div className="crpf-swiss-grid mt-6 md:grid-cols-2 rounded-xl overflow-hidden shadow-editorial">
                {vertical.researchProjects.map((proj, idx) => (
                  <MotionReveal key={proj.id} delay={idx * 0.05} className="crpf-swiss-cell group p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-muted">
                        {proj.year} · {proj.projectStatus}
                      </span>
                      {proj.isDemo && <DemoBadge label="Sample" />}
                    </div>
                    <h3 className="mt-2 font-sans text-lg font-bold text-forest">{proj.title}</h3>
                    <p className="mt-2 text-sm text-ink-muted">{proj.summary}</p>
                    <div className="mt-4">
                      <Link
                        to={`/research/${proj.category}/${proj.slug}`}
                        className="crpf-link-underline text-xs font-bold uppercase tracking-wider text-champagne-dark hover:text-forest"
                      >
                        <span>View Outcome Details</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                      </Link>
                    </div>
                  </MotionReveal>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="font-serif text-3xl font-semibold text-forest">Relevant Domain Experts</h2>
            <div className="crpf-swiss-grid mt-6 sm:grid-cols-2 lg:grid-cols-4 rounded-xl overflow-hidden shadow-editorial">
              {(vertical.relatedExperts || []).map((person, idx) => (
                <MotionReveal key={person.id} delay={idx * 0.04} className="crpf-swiss-cell">
                  <Link to={`/people/${person.slug}`} className="group block h-full p-5">
                    {person.isDemo && (
                      <div className="mb-2">
                        <DemoBadge label="Sample Slot" />
                      </div>
                    )}
                    <h3 className="font-sans text-base font-bold text-forest group-hover:text-emerald-muted">
                      {person.fullName}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-emerald-muted">{person.designation}</p>
                    <p className="mt-1 text-xs text-ink-muted">{person.department}</p>
                  </Link>
                </MotionReveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
