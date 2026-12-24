import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Mail, Phone, UserCheck } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { TeamMember } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal, MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';

interface PersonDetail extends TeamMember {
  ledProjects?: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    category: string;
    year: number;
    projectStatus: string;
    isDemo: boolean;
  }[];
}

export function PersonDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: person, isLoading, isError } = useQuery({
    queryKey: ['public-person-detail', slug],
    queryFn: () => apiRequest<PersonDetail>(`/public/people/${slug}`),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !person) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center text-ice">
        <h1 className="font-display text-3xl font-bold">Profile Not Found</h1>
        <Link to="/people" className="crpf-link-underline mt-4 text-sm font-semibold text-electric-glow">
          ← Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${person.fullName} | People & Expertise — CRPF`}
        description={`${person.designation} — ${person.department}. ${person.bio.slice(0, 140)}`}
        canonicalPath={`/people/${person.slug}`}
      />

      <PageHeroBand
        theme="dark"
        indexCode="Researcher Profile"
        eyebrow={person.category.replace(/_/g, ' ')}
        topBreadcrumb={
          <Link
            to="/people"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>Back to People &amp; Expertise</span>
          </Link>
        }
        title={person.fullName}
        description={`${person.designation} · ${person.department}`}
      />

      <section className="bg-ice py-16 text-midnight">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-ice-border bg-white shadow-editorial-lg lg:grid-cols-12">
            {/* Left Portrait & Contact Rail */}
            <div className="group flex flex-col justify-between bg-midnight p-8 text-ice lg:col-span-4">
              <div>
                <ImageReveal>
                  {person.photo?.url ? (
                    <img
                      src={resolveMediaUrl(person.photo.url) || ''}
                      alt={person.photo.altText || person.fullName}
                      className="crpf-portrait-mono mx-auto aspect-square w-56 rounded-2xl border border-electric/45 object-cover shadow-electric-glow group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="crpf-portrait-mono mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border border-platinum/25 bg-sapphire">
                      <UserCheck className="h-20 w-20 text-platinum/70" aria-hidden="true" />
                    </div>
                  )}
                </ImageReveal>

                {person.isDemo && (
                  <div className="mt-5 flex justify-center">
                    <DemoBadge />
                  </div>
                )}
              </div>

              <div className="mt-8 space-y-3 border-t border-platinum/15 pt-6 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-electric-glow">
                  Approved Contact &amp; Links
                </p>
                {person.email && (
                  <a
                    href={`mailto:${person.email}`}
                    className="crpf-link-underline flex items-center gap-2 font-semibold text-ice hover:text-electric-glow"
                  >
                    <Mail className="h-4 w-4 text-electric-glow" aria-hidden="true" />
                    <span>{person.email}</span>
                  </a>
                )}
                {person.phone && (
                  <p className="flex items-center gap-2 text-platinum">
                    <Phone className="h-4 w-4 text-electric-glow" aria-hidden="true" />
                    <span>{person.phone}</span>
                  </p>
                )}
                <div className="flex flex-wrap gap-3 pt-2">
                  {person.linkedinUrl && (
                    <a
                      href={person.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crpf-link-underline font-semibold text-electric-glow"
                    >
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {person.scholarUrl && (
                    <a
                      href={person.scholarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crpf-link-underline font-semibold text-electric-glow"
                    >
                      <span>Google Scholar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                  {person.orcidUrl && (
                    <a
                      href={person.orcidUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crpf-link-underline font-semibold text-electric-glow"
                    >
                      <span>ORCID</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Biography, Expertise & Research Interests */}
            <div className="flex flex-col justify-between lg:col-span-8">
              <div className="p-8 sm:p-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-electric-dark">
                  Biography &amp; Mandate
                </span>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">{person.bio}</p>
              </div>

              <div className="grid border-t border-ice-border md:grid-cols-2">
                <div className="border-b border-ice-border bg-ice p-7 md:border-b-0 md:border-r">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-midnight">
                    Areas of Expertise
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(person.expertiseJson || []).map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-ice-border bg-white px-3 py-1 text-xs font-semibold text-sapphire"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-7">
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-midnight">
                    Research Interests
                  </h2>
                  <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-ink-muted">
                    {(person.researchInterestsJson || []).map((interest) => (
                      <li key={interest}>{interest}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {person.ledProjects && person.ledProjects.length > 0 && (
            <div className="mt-12">
              <h2 className="font-display text-2xl font-bold text-midnight">Associated Research Initiatives</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {person.ledProjects.map((proj, idx) => (
                  <MotionReveal key={proj.id} delay={idx * 0.05}>
                    <Link to={`/research/${proj.category}/${proj.slug}`} className="block h-full">
                      <SpotlightCard tilt variant="light" className="group h-full p-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-electric-dark">{proj.year}</span>
                          {proj.isDemo && <DemoBadge label="Sample" />}
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold text-midnight group-hover:text-electric-dark">
                          {proj.title}
                        </h3>
                        <p className="mt-1.5 text-xs text-ink-muted">{proj.summary}</p>
                      </SpotlightCard>
                    </Link>
                  </MotionReveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
