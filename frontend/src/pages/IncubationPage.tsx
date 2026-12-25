import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, CheckCircle2, FileUp, FlaskConical, Lightbulb, Loader2, Rocket, ShieldCheck, Users } from 'lucide-react';
import { apiRequest, ApiError } from '../services/api';
import { WebsiteSettings } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { SectionHeader } from '../components/SectionHeader';
import { ImageReveal, MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

const SUPPORT_OPTIONS = [
  'Pre-Incubation Workspace',
  'Technical & Faculty Mentorship',
  'Laboratory & Testing Access',
  'Seed / Grant Readiness',
  'Business & Legal Guidance',
  'IP & Patent Filing Support',
];

const incubationSchema = z.object({
  founderName: z.string().trim().min(2, 'Founder name is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().regex(/^[+]?[0-9\s\-().]{7,20}$/, 'Enter a valid phone number'),
  startupName: z.string().trim().min(2, 'Startup name is required'),
  domain: z.string().trim().min(2, 'Domain is required'),
  stage: z.enum(['Idea / Concept', 'Prototype / MVP', 'Early Traction', 'Revenue / Scaling']),
  businessIdea: z.string().trim().min(20, 'Describe your venture idea in at least 20 characters'),
  websiteUrl: z.string().optional(),
});

type IncubationFormValues = z.infer<typeof incubationSchema>;

export function IncubationPage() {
  const { settings } = useOutletContext<{ settings?: WebsiteSettings }>();
  const [selectedSupport, setSelectedSupport] = useState<string[]>(['Pre-Incubation Workspace', 'Technical & Faculty Mentorship']);
  const [pitchDeckFile, setPitchDeckFile] = useState<File | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const supportPillars = settings?.incubationSupportJson || [
    { title: 'Pre-Incubation', description: 'Idea validation, problem-solution fit clinics, and prototype scoping for early founders.' },
    { title: 'Mentorship', description: 'Structured guidance from academic researchers, domain specialists, and IAB industry leaders.' },
    { title: 'Funding Opportunities', description: 'Readiness support for government grants, seed schemes, and angel networks.' },
    { title: 'Laboratory Access', description: 'Access to specialised engineering, computing, IoT, and testing facilities at CIT campus.' },
    { title: 'Business Guidance', description: 'Company incorporation, compliance orientation, and go-to-market planning.' },
    { title: 'Intellectual Property Support', description: 'Prior-art search assistance, patent drafting workflows, and licensing strategy.' },
  ];

  const icons = [Rocket, Users, Building2, FlaskConical, ShieldCheck, Lightbulb];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IncubationFormValues>({
    resolver: zodResolver(incubationSchema),
    mode: 'onBlur',
    defaultValues: { stage: 'Idea / Concept' },
  });

  const toggleSupport = (option: string) => {
    setSelectedSupport((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const onSubmit = async (values: IncubationFormValues) => {
    setSubmitError(null);
    try {
      const formData = new FormData();
      formData.append('founderName', values.founderName);
      formData.append('email', values.email);
      formData.append('phone', values.phone);
      formData.append('startupName', values.startupName);
      formData.append('domain', values.domain);
      formData.append('stage', values.stage);
      formData.append('businessIdea', values.businessIdea);
      formData.append('supportRequired', JSON.stringify(selectedSupport));
      if (values.websiteUrl) formData.append('websiteUrl', values.websiteUrl);
      if (pitchDeckFile) formData.append('pitchDeck', pitchDeckFile);

      const res = await apiRequest<{ referenceNumber: string }>('/public/incubation-applications', {
        method: 'POST',
        body: formData,
      });
      setSubmittedRef(res.referenceNumber);
      setPitchDeckFile(null);
      reset();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Unable to submit incubation application.');
    }
  };

  return (
    <>
      <SeoHead
        title="Startup Incubation | Cambrian Research Park Foundation"
        description="CRPF Startup Incubation Programme: pre-incubation, mentorship, funding readiness, CIT laboratory access, business guidance, and IP support."
        canonicalPath="/incubation"
      />

      <PageHeroBand
        theme="dark"
        indexCode="06"
        eyebrow="Incubation & Entrepreneurship"
        title={
          <>
            From Laboratory <span className="crpf-text-electric-shimmer font-bold">Prototype</span> to{' '}
            <span className="crpf-text-electric-shimmer font-bold">Venture Scale</span>
          </>
        }
        description="Supporting student, faculty, and deep-tech founders with pre-incubation workspaces, laboratory infrastructure, domain mentorship, and IP commercialisation guidance."
        rightSlot={
          <ImageReveal delay={0.1}>
            <SpotlightCard variant="glass-dark" className="group overflow-hidden border-electric/35">
              <div data-cursor-view="View" className="overflow-hidden">
                <img
                  src="/images/incubation-hub.webp"
                  alt="Startup founders prototyping IoT and robotics hardware inside CRPF incubation studio"
                  width={800}
                  height={533}
                  className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
                />
              </div>
            </SpotlightCard>
          </ImageReveal>
        }
      />

      {/* Six Support Pillars Swiss Matrix */}
      <section data-theme="ivory" className="crpf-view-reveal bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            indexCode="01"
            eyebrow="Founder Support"
            title="Six Dimensions of Incubation Support"
            layout="split"
            subtitle="Structured resources tailored for early-stage deep-tech and engineering-led ventures."
          />

          <div className="crpf-swiss-grid mt-10 overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-3 shadow-editorial">
            {supportPillars.map((pillar, idx) => {
              const Icon = icons[idx % icons.length];
              return (
                <MotionReveal key={pillar.title} delay={idx * 0.04} className="crpf-swiss-cell group p-7">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest text-champagne transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-bold tracking-widest text-champagne-dark">0{idx + 1}</span>
                  </div>
                  <h2 className="mt-4 font-serif text-xl font-semibold text-forest">{pillar.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{pillar.description}</p>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Asymmetric Intake Rail + Form */}
      <section id="apply" data-theme="ivory" className="border-t border-sage-border bg-sage py-16 text-midnight">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Sticky Review Workflow Guide */}
          <div className="lg:col-span-4">
            <div className="crpf-swiss-grid overflow-hidden rounded-xl lg:sticky lg:top-24 shadow-editorial">
              <div className="crpf-swiss-cell p-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne-dark">
                  Evaluation Process
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-forest">
                  Venture Intake &amp; Confidentiality
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  All uploaded pitch decks and venture summaries are stored privately and reviewed strictly by authorised CRPF evaluation personnel.
                </p>
              </div>
              {[
                { step: '01', title: 'Initial Intake', desc: 'Online submission with domain & support profile.' },
                { step: '02', title: 'Technical Screening', desc: 'Faculty & domain mentor feasibility review.' },
                { step: '03', title: 'Cohort Onboarding', desc: 'Access to CIT labs, mentorship & IP clinics.' },
              ].map((s) => (
                <div key={s.step} className="crpf-swiss-cell flex gap-3 p-5">
                  <span className="text-xs font-bold tracking-widest text-champagne-dark">{s.step}</span>
                  <div>
                    <p className="text-xs font-bold text-forest">{s.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Application Form */}
          <div className="lg:col-span-8">
            <MotionReveal>
              <SpotlightCard variant="glass-light" className="p-8 sm:p-10">
                <SectionHeader
                  eyebrow="Incubation Intake"
                  title="Apply for Startup Incubation"
                  subtitle="Complete your venture profile below. An intake reference number is issued immediately upon confirmation."
                />

                {submittedRef ? (
                  <div role="status" aria-live="polite" className="crpf-success-pop mt-8 rounded-lg border border-emerald-muted/35 bg-sage/60 p-6">
                    <div className="flex items-center gap-2 text-emerald-deep">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-semibold">Application Submitted Successfully</h3>
                    </div>
                    <p className="mt-2 text-sm text-forest">
                      Thank you for applying to the CRPF Startup Incubation Cell. Our review committee has been notified.
                    </p>
                    <div className="mt-4 rounded-md border border-champagne/35 bg-ivory-card p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">Reference Number</p>
                      <p className="mt-1 font-serif text-2xl font-semibold text-forest">{submittedRef}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="crpf-link-underline mt-4 text-xs font-semibold text-champagne-dark"
                    >
                      Submit another application
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
                    {submitError && (
                      <div role="alert" className="crpf-validation-msg rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                        {submitError}
                      </div>
                    )}

                    <div className="visually-hidden" aria-hidden="true">
                      <label htmlFor="inc-website">Website</label>
                      <input id="inc-website" type="text" tabIndex={-1} autoComplete="off" {...register('websiteUrl')} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="inc-founder" className="block text-xs font-semibold text-forest">
                          Founder Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="inc-founder"
                          type="text"
                          autoComplete="name"
                          required
                          aria-invalid={Boolean(errors.founderName)}
                          {...register('founderName')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.founderName && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.founderName.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="inc-email" className="block text-xs font-semibold text-forest">
                          Email Address <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="inc-email"
                          type="email"
                          autoComplete="email"
                          required
                          aria-invalid={Boolean(errors.email)}
                          {...register('email')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.email && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.email.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="inc-phone" className="block text-xs font-semibold text-forest">
                          Phone Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="inc-phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          aria-invalid={Boolean(errors.phone)}
                          {...register('phone')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.phone && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.phone.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="inc-startup" className="block text-xs font-semibold text-forest">
                          Startup / Venture Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="inc-startup"
                          type="text"
                          required
                          aria-invalid={Boolean(errors.startupName)}
                          {...register('startupName')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.startupName && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.startupName.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="inc-domain" className="block text-xs font-semibold text-forest">
                          Startup Domain <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="inc-domain"
                          type="text"
                          placeholder="e.g., Robotics, CleanTech, FinTech, AI"
                          required
                          aria-invalid={Boolean(errors.domain)}
                          {...register('domain')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.domain && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.domain.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="inc-stage" className="block text-xs font-semibold text-forest">
                          Current Development Stage <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="inc-stage"
                          {...register('stage')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        >
                          <option value="Idea / Concept">Idea / Concept</option>
                          <option value="Prototype / MVP">Prototype / MVP</option>
                          <option value="Early Traction">Early Traction</option>
                          <option value="Revenue / Scaling">Revenue / Scaling</option>
                        </select>
                      </div>
                    </div>

                    <fieldset className="rounded-lg border border-sage-border bg-ivory-alt/70 p-4">
                      <legend className="px-1 text-xs font-semibold text-forest">Support Required</legend>
                      <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                        {SUPPORT_OPTIONS.map((opt) => (
                          <label key={opt} className="flex cursor-pointer items-center gap-2 text-xs text-forest">
                            <input
                              type="checkbox"
                              checked={selectedSupport.includes(opt)}
                              onChange={() => toggleSupport(opt)}
                              className="h-4 w-4 accent-forest"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div>
                      <label htmlFor="inc-idea" className="block text-xs font-semibold text-forest">
                        Business Idea &amp; Problem Statement <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="inc-idea"
                        rows={4}
                        required
                        aria-invalid={Boolean(errors.businessIdea)}
                        {...register('businessIdea')}
                        className="mt-1.5 w-full rounded-md border border-sage-border bg-ivory p-3 text-sm text-forest"
                      />
                      {errors.businessIdea && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.businessIdea.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="inc-deck" className="block text-xs font-semibold text-forest">
                        Optional Pitch Deck (PDF or PPT/PPTX, max 10MB — Stored Privately)
                      </label>
                      <div className="mt-1.5 flex items-center gap-3">
                        <label
                          htmlFor="inc-deck"
                          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sage-border bg-ivory-alt px-4 py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-sage/60"
                        >
                          <FileUp className="h-4 w-4 text-champagne-dark" aria-hidden="true" />
                          <span>{pitchDeckFile ? pitchDeckFile.name : 'Choose Pitch Deck File'}</span>
                        </label>
                        <input
                          id="inc-deck"
                          type="file"
                          accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                          className="visually-hidden"
                          onChange={(e) => setPitchDeckFile(e.target.files?.[0] || null)}
                        />
                        {pitchDeckFile && (
                          <button
                            type="button"
                            onClick={() => setPitchDeckFile(null)}
                            className="text-xs font-semibold text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <CtaButton
                      type="submit"
                      variant="navy"
                      disabled={isSubmitting}
                      className="min-h-[48px] w-full px-6 py-3 text-sm font-bold"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Submitting Application...</span>
                        </>
                      ) : (
                        <span>Submit Incubation Application</span>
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
