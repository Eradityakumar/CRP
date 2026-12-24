import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { InnovationVertical } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { InnovationEcosystem } from '../components/InnovationEcosystem';
import { VerticalIcon } from '../components/VerticalIcon';
import { CardSkeleton } from '../components/Skeletons';
import { MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';

export function VerticalsPage() {
  const { data: verticals = [], isLoading } = useQuery({
    queryKey: ['public-verticals'],
    queryFn: () => apiRequest<InnovationVertical[]>('/public/verticals'),
  });

  return (
    <>
      <SeoHead
        title="Innovation Verticals | Cambrian Research Park Foundation"
        description="Explore all six innovation verticals at CRPF: Consultancy, Startup Incubation, Training, Industrial Research, Tech Transfer & IP, and CSR Outreach."
        canonicalPath="/verticals"
      />

      <PageHeroBand
        theme="dark"
        indexCode="02"
        eyebrow="What We Do"
        title={
          <>
            Six <span className="crpf-text-electric-shimmer">Innovation</span> Verticals
          </>
        }
        description="Interact with the orbital research hub below or examine the full capability breakdown for each operational engine."
      />

      {!isLoading && <InnovationEcosystem verticals={verticals} />}

      <section className="bg-ice py-16 text-midnight">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <CardSkeleton count={6} />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {verticals.map((v, idx) => (
                <MotionReveal key={v.id} delay={idx * 0.04} className="h-full">
                  <SpotlightCard tilt variant="light" data-cursor="Vertical" className="group h-full p-7">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sapphire text-electric-glow shadow-sm transition-transform duration-300 group-hover:scale-110">
                          <VerticalIcon name={v.iconName} className="h-6 w-6" />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-electric-dark">
                            Vertical 0{idx + 1}
                          </span>
                          <h2 className="mt-0.5 font-display text-2xl font-bold text-midnight group-hover:text-electric-dark transition-colors">
                            {v.title}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-ink-muted">{v.shortDescription}</p>

                    {v.servicesJson?.length > 0 && (
                      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                        {v.servicesJson.slice(0, 4).map((srv) => (
                          <li key={srv} className="flex items-start gap-2 text-xs font-medium text-midnight">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" aria-hidden="true" />
                            <span>{srv}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto pt-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ice-border pt-4">
                        <div className="flex flex-wrap gap-1.5">
                          {(v.tagsJson || []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-ice-border bg-ice px-2.5 py-0.5 text-[10px] font-semibold text-sapphire"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <Link
                          to={`/verticals/${v.slug}`}
                          className="crpf-link-underline text-xs font-bold uppercase tracking-wider text-electric-dark hover:text-midnight"
                        >
                          <span>View Vertical Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </MotionReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
