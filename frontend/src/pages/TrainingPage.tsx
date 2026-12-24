import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, Clock, GraduationCap, Monitor } from 'lucide-react';
import { apiRequest } from '../services/api';
import { TrainingProgramme } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { CardSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal, MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

export function TrainingPage() {
  const { data: programmes = [], isLoading } = useQuery({
    queryKey: ['public-training-programmes'],
    queryFn: () => apiRequest<TrainingProgramme[]>('/public/training'),
  });

  return (
    <>
      <SeoHead
        title="Training Programmes | Cambrian Research Park Foundation"
        description="Industry-relevant capacity building programmes in AI & Machine Learning, Cloud & DevOps, Cybersecurity, Embedded Systems & IoT, Sustainable Technologies, and Research Methodology & IP."
        canonicalPath="/training"
      />

      <PageHeroBand
        theme="dark"
        indexCode="05"
        eyebrow="Capacity Building"
        title={
          <>
            Executive &amp; <span className="crpf-text-electric-shimmer">Technical Training</span> Bento
          </>
        }
        description="Six specialised tracks designed for industry professionals, graduates, and academic scholars. Programmes open for enrollment only once their cohort schedule and delivery plan are officially approved."
        rightSlot={
          <ImageReveal delay={0.1}>
            <SpotlightCard variant="glass-dark" className="group overflow-hidden border-electric/35">
              <div data-cursor-view="View" className="overflow-hidden">
                <img
                  src="/images/training-workshop.webp"
                  alt="Engineers and faculty participating in a CRPF technical training seminar"
                  width={800}
                  height={533}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                />
              </div>
            </SpotlightCard>
          </ImageReveal>
        }
      />

      <section data-theme="ivory" className="bg-ice py-16 text-midnight">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <CardSkeleton count={6} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {programmes.map((prog, idx) => {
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

                return (
                  <MotionReveal key={prog.id} delay={idx * 0.04} className={`${spanClass} h-full`}>
                    <SpotlightCard
                      tilt
                      variant={idx % 3 === 0 ? 'glass-dark' : 'light'}
                      data-cursor="Programme"
                      className={`group h-full p-7 ${
                        idx % 3 === 0 ? 'text-ice' : 'text-midnight'
                      }`}
                    >
                      {idx === 0 && (
                        <div data-cursor-view="View" className="mb-5 overflow-hidden rounded-xl border border-platinum/20">
                          <img
                            src="/images/training-workshop.webp"
                            alt={prog.title}
                            loading="lazy"
                            className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            idx % 3 === 0
                              ? 'border-electric/45 bg-sapphire text-electric-glow'
                              : 'border-ice-border bg-ice text-sapphire'
                          }`}
                        >
                          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                          0{idx + 1} · {prog.category}
                        </span>
                        {prog.isRegistrationOpen ? (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              idx % 3 === 0
                                ? 'bg-electric/25 text-ice'
                                : 'bg-electric/15 text-electric-dark'
                            }`}
                          >
                            {prog.isDemo ? 'Open (Sample Cohort)' : 'Open for Registration'}
                          </span>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              idx % 3 === 0
                                ? 'bg-midnight/60 text-platinum'
                                : 'bg-ice-alt text-ink-muted'
                            }`}
                          >
                            Schedule Pending Approval
                          </span>
                        )}
                      </div>

                      {prog.isDemo && (
                        <div className="mt-3">
                          <DemoBadge label="Sample Cohort · Pending Verification" />
                        </div>
                      )}

                      <h2
                        className={`mt-4 font-display font-bold transition-colors ${
                          idx === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'
                        } ${idx % 3 === 0 ? 'text-ice group-hover:text-electric-glow' : 'text-midnight group-hover:text-electric-dark'}`}
                      >
                        {prog.title}
                      </h2>
                      <p className={`mt-2.5 flex-1 text-sm leading-relaxed ${idx % 3 === 0 ? 'text-platinum/85' : 'text-ink-muted'}`}>
                        {prog.overview}
                      </p>

                      <dl className={`mt-5 space-y-2 border-t pt-4 text-xs ${idx % 3 === 0 ? 'border-platinum/15 text-platinum/80' : 'border-ice-border text-ink-muted'}`}>
                        <div className="flex items-center gap-2">
                          <Clock className={`h-3.5 w-3.5 ${idx % 3 === 0 ? 'text-electric' : 'text-electric-dark'}`} aria-hidden="true" />
                          <span><strong>Duration:</strong> {prog.duration}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Monitor className={`h-3.5 w-3.5 ${idx % 3 === 0 ? 'text-electric' : 'text-electric-dark'}`} aria-hidden="true" />
                          <span><strong>Mode:</strong> {prog.deliveryMode}</span>
                        </div>
                        {prog.scheduleText && (
                          <div className="flex items-center gap-2">
                            <Calendar className={`h-3.5 w-3.5 ${idx % 3 === 0 ? 'text-electric' : 'text-electric-dark'}`} aria-hidden="true" />
                            <span><strong>Schedule:</strong> {prog.scheduleText}</span>
                          </div>
                        )}
                      </dl>

                      <div className="mt-6 pt-3">
                        <CtaButton
                          to={`/training/${prog.slug}`}
                          variant={prog.isRegistrationOpen ? 'electric' : idx % 3 === 0 ? 'glass' : 'navy'}
                          className="w-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
                        >
                          <span>{prog.isRegistrationOpen ? 'View Syllabus & Apply Now' : 'View Programme Curriculum'}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                        </CtaButton>
                      </div>
                    </SpotlightCard>
                  </MotionReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
