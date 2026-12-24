import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileDown,
  Loader2,
  Lock,
  Monitor,
  User,
} from 'lucide-react';
import { apiRequest, ApiError, resolveMediaUrl } from '../services/api';
import { TrainingProgramme } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

const registrationSchema = z.object({
  applicantName: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().regex(/^[+]?[0-9\s\-().]{7,20}$/, 'Enter a valid contact number'),
  organization: z.string().trim().min(2, 'Institution or organisation is required'),
  qualification: z.string().trim().min(2, 'Qualification is required'),
  notes: z.string().trim().max(1000).optional(),
  websiteUrl: z.string().optional(),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

export function TrainingDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: programme, isLoading, isError } = useQuery({
    queryKey: ['public-training-detail', slug],
    queryFn: () => apiRequest<TrainingProgramme>(`/public/training/${slug}`),
    enabled: Boolean(slug),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    mode: 'onBlur',
  });

  const onSubmit = async (values: RegistrationFormValues) => {
    if (!programme) return;
    setSubmitError(null);
    try {
      const res = await apiRequest<{ referenceNumber: string; programmeTitle: string }>(
        '/public/training-registrations',
        {
          method: 'POST',
          body: JSON.stringify({
            programmeId: programme.id,
            ...values,
          }),
        }
      );
      setSubmittedRef(res.referenceNumber);
      reset();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Unable to submit registration right now.');
    }
  };

  if (isLoading) return <PageSkeleton />;
  if (isError || !programme) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-forest">Training Programme Not Found</h1>
        <Link to="/training" className="crpf-link-underline mt-4 text-sm font-semibold text-champagne-dark">
          ← Back to Training Programmes
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${programme.title} | CRPF Training Programmes`}
        description={programme.overview.slice(0, 155)}
        canonicalPath={`/training/${programme.slug}`}
      />

      <PageHeroBand
        theme="dark"
        indexCode="Curriculum Dossier"
        eyebrow={programme.category}
        topBreadcrumb={
          <Link
            to="/training"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>All Training Programmes</span>
          </Link>
        }
        title={programme.title}
        description={programme.overview}
        rightSlot={
          <div className="divide-y divide-platinum/15 overflow-hidden rounded-2xl border border-platinum/20 bg-sapphire-card/85 shadow-sapphire backdrop-blur-md">
            <div className="flex items-start gap-3 p-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-electric-glow">Duration</p>
                <p className="text-sm font-semibold text-ice">{programme.duration}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4">
              <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-electric-glow">Delivery Mode</p>
                <p className="text-sm font-semibold text-ice">{programme.deliveryMode}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-electric-glow">Schedule</p>
                <p className="text-sm font-semibold text-ice">
                  {programme.scheduleText || 'Pending client schedule approval'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-electric-glow">Trainer / Lead Faculty</p>
                <p className="text-sm font-semibold text-ice">{programme.trainerName}</p>
              </div>
            </div>
          </div>
        }
      />

      <section className="bg-ivory py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Curriculum & Eligibility */}
          <div className="space-y-8 lg:col-span-7">
            <MotionReveal>
              <div className="crpf-swiss-grid overflow-hidden rounded-xl shadow-editorial">
                {programme.isDemo && (
                  <div className="crpf-swiss-cell px-6 py-3">
                    <DemoBadge label="Sample Cohort · Pending Verification" />
                  </div>
                )}
                {programme.feesApproved && programme.feesText && (
                  <div className="crpf-swiss-cell flex items-center justify-between px-6 py-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">Approved Programme Fee</span>
                    <span className="text-base font-bold text-emerald-muted">{programme.feesText}</span>
                  </div>
                )}
                <div className="crpf-swiss-cell p-7">
                  <h2 className="font-serif text-2xl font-semibold text-forest">Eligibility</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{programme.eligibility}</p>
                </div>
                <div className="crpf-swiss-cell p-7">
                  <h2 className="font-serif text-2xl font-semibold text-forest">Learning Outcomes</h2>
                  <ul className="mt-3 space-y-2.5">
                    {(programme.learningOutcomesJson || []).map((outcome) => (
                      <li key={outcome} className="flex items-start gap-2.5 text-sm text-forest">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-muted" aria-hidden="true" />
                        <span>{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="crpf-swiss-cell p-7">
                  <h2 className="font-serif text-2xl font-semibold text-forest">Curriculum Outline</h2>
                  <div className="crpf-swiss-grid mt-4 overflow-hidden rounded-lg">
                    {(programme.curriculumJson || []).map((mod, mIdx) => (
                      <div key={mod.module} className="bg-ivory p-4">
                        <h3 className="text-sm font-bold text-forest">
                          <span className="mr-2 text-xs text-champagne-dark">0{mIdx + 1}</span>
                          {mod.module}
                        </h3>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink-muted">
                          {mod.topics.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {programme.brochure?.url && (
                    <div className="mt-6 border-t border-sage-border/70 pt-5">
                      <a
                        href={resolveMediaUrl(programme.brochure.url) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="crpf-cta-btn crpf-cta-outline px-4 py-2.5 text-xs font-bold uppercase tracking-wider"
                      >
                        <FileDown className="h-4 w-4" aria-hidden="true" />
                        <span>Download Programme Brochure</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </MotionReveal>
          </div>

          {/* Sticky Registration Form */}
          <div className="lg:col-span-5">
            <MotionReveal delay={0.1} className="sticky top-24">
              <SpotlightCard variant="glass-light" className="p-7">
                <h2 className="font-serif text-2xl font-semibold text-forest">Programme Registration</h2>

                {!programme.isRegistrationOpen ? (
                  <div className="mt-5 rounded-lg border border-sage-border bg-sage/55 p-6">
                    <div className="flex items-center gap-2.5 text-forest">
                      <Lock className="h-5 w-5 text-champagne-dark" aria-hidden="true" />
                      <h3 className="text-base font-bold">Registration Pending Schedule Approval</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      This programme’s cohort dates and enrollment intake are currently awaiting final administrative approval. For institutional or corporate batch enquiries, please contact our team.
                    </p>
                    <div className="mt-4">
                      <CtaButton to="/contact" variant="navy" className="px-4 py-2.5 text-xs font-bold">
                        Enquire for Corporate Cohort →
                      </CtaButton>
                    </div>
                  </div>
                ) : submittedRef ? (
                  <div role="status" aria-live="polite" className="crpf-success-pop mt-5 rounded-lg border border-emerald-muted/35 bg-sage/60 p-6">
                    <div className="flex items-center gap-2 text-emerald-deep">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-semibold">Registration Confirmed</h3>
                    </div>
                    <p className="mt-2 text-sm text-forest">
                      Your application for <strong>{programme.title}</strong> has been saved. A confirmation email has been dispatched.
                    </p>
                    <div className="mt-4 rounded-md border border-champagne/35 bg-ivory-card p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                        Application Reference Number
                      </p>
                      <p className="mt-1 font-serif text-xl font-semibold text-forest">{submittedRef}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="crpf-link-underline mt-4 text-xs font-semibold text-champagne-dark"
                    >
                      Submit another registration
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
                    <p className="text-xs text-ink-muted">
                      Complete the form below to apply. A unique reference number will be issued upon submission.
                    </p>

                    {programme.registrationDeadline && (
                      <p className="text-xs font-semibold text-champagne-dark">
                        Registration Deadline:{' '}
                        {new Date(programme.registrationDeadline).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    )}

                    {submitError && (
                      <div role="alert" className="crpf-validation-msg rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                        {submitError}
                      </div>
                    )}

                    <div className="visually-hidden" aria-hidden="true">
                      <label htmlFor="trn-website">Website URL</label>
                      <input id="trn-website" type="text" tabIndex={-1} autoComplete="off" {...register('websiteUrl')} />
                    </div>

                    <div>
                      <label htmlFor="trn-name" className="block text-xs font-semibold text-forest">
                        Full Name <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="trn-name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(errors.applicantName)}
                        aria-describedby={errors.applicantName ? 'trn-name-err' : undefined}
                        {...register('applicantName')}
                        className="mt-1 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.applicantName && (
                        <p id="trn-name-err" className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.applicantName.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="trn-email" className="block text-xs font-semibold text-forest">
                        Email Address <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="trn-email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'trn-email-err' : undefined}
                        {...register('email')}
                        className="mt-1 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.email && (
                        <p id="trn-email-err" className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="trn-phone" className="block text-xs font-semibold text-forest">
                        Phone Number <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="trn-phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'trn-phone-err' : undefined}
                        {...register('phone')}
                        className="mt-1 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.phone && (
                        <p id="trn-phone-err" className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.phone.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="trn-org" className="block text-xs font-semibold text-forest">
                        Institution / Organisation <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="trn-org"
                        type="text"
                        autoComplete="organization"
                        required
                        aria-invalid={Boolean(errors.organization)}
                        aria-describedby={errors.organization ? 'trn-org-err' : undefined}
                        {...register('organization')}
                        className="mt-1 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.organization && (
                        <p id="trn-org-err" className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.organization.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="trn-qual" className="block text-xs font-semibold text-forest">
                        Highest Qualification <span aria-hidden="true" className="text-red-600">*</span>
                      </label>
                      <input
                        id="trn-qual"
                        type="text"
                        required
                        placeholder="e.g., B.E. CSE, M.Tech, Working Engineer"
                        aria-invalid={Boolean(errors.qualification)}
                        aria-describedby={errors.qualification ? 'trn-qual-err' : undefined}
                        {...register('qualification')}
                        className="mt-1 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.qualification && (
                        <p id="trn-qual-err" className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.qualification.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="trn-notes" className="block text-xs font-semibold text-forest">
                        Learning Goals / Notes (Optional)
                      </label>
                      <textarea
                        id="trn-notes"
                        rows={3}
                        {...register('notes')}
                        className="mt-1 w-full rounded-md border border-sage-border bg-ivory p-3 text-sm text-forest"
                      />
                    </div>

                    <CtaButton
                      type="submit"
                      variant="navy"
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full px-5 py-3 text-sm font-bold"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Submitting Registration...</span>
                        </>
                      ) : (
                        <span>Apply Now</span>
                      )}
                    </CtaButton>
                  </form>
                )}
              </SpotlightCard>
            </MotionReveal>
          </div>
        </div>
      </section>
    </>
  );
}
