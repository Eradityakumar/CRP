import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ExternalLink, FileUp, Handshake, Loader2 } from 'lucide-react';
import { apiRequest, ApiError, resolveMediaUrl } from '../services/api';
import { Partner } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { SectionHeader } from '../components/SectionHeader';
import { DemoBadge } from '../components/DemoBadge';
import { MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

const collabSchema = z.object({
  organizationName: z.string().trim().min(2, 'Organisation name is required'),
  contactPerson: z.string().trim().min(2, 'Contact person name is required'),
  businessEmail: z.string().trim().email('Valid business email required'),
  phone: z.string().trim().regex(/^[+]?[0-9\s\-().]{7,20}$/, 'Valid phone number required'),
  organizationType: z.enum([
    'Industry / Enterprise',
    'MSME / Startup',
    'Academic Institution',
    'Government / Public Sector',
    'NGO / CSR Foundation',
    'Research Organisation',
  ]),
  areaOfCollaboration: z.string().trim().min(2, 'Area of collaboration is required'),
  requirements: z.string().trim().min(15, 'Please describe requirements (at least 15 characters)'),
  websiteUrl: z.string().optional(),
});

type CollabFormValues = z.infer<typeof collabSchema>;

export function PartnershipsPage() {
  const [supportingDoc, setSupportingDoc] = useState<File | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: partners = [] } = useQuery({
    queryKey: ['public-partners'],
    queryFn: () => apiRequest<Partner[]>('/public/partners'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CollabFormValues>({
    resolver: zodResolver(collabSchema),
    mode: 'onBlur',
    defaultValues: { organizationType: 'Industry / Enterprise' },
  });

  const onSubmit = async (values: CollabFormValues) => {
    setSubmitError(null);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([k, v]) => {
        if (v !== undefined) formData.append(k, v);
      });
      if (supportingDoc) formData.append('supportingDoc', supportingDoc);

      const res = await apiRequest<{ referenceNumber: string }>('/public/collaboration-enquiries', {
        method: 'POST',
        body: formData,
      });
      setSubmittedRef(res.referenceNumber);
      setSupportingDoc(null);
      reset();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Unable to submit partnership enquiry.');
    }
  };

  return (
    <>
      <SeoHead
        title="Partnerships & Collaboration | Cambrian Research Park Foundation"
        description="Collaborate with CRPF on sponsored research, joint labs, technology licensing, corporate training, and CSR outreach."
        canonicalPath="/partnerships"
      />

      <PageHeroBand
        indexCode="07"
        eyebrow="Industry & Institutional Collaboration"
        title={
          <>
            <span className="crpf-text-electric-shimmer font-bold">Partner</span> With CRPF
          </>
        }
        description="Co-create applied engineering solutions, sponsor faculty-led research, establish joint labs, or deploy CSR technology initiatives with measurable impact."
      />

      {/* Partner Directory Swiss Grid */}
      <section className="crpf-view-reveal bg-ivory py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            indexCode="01"
            eyebrow="Partner Directory"
            title="Approved Ecosystem & Academic Partners"
            layout="split"
            subtitle="Only verified partnerships and clearly designated pending slots are displayed — no fictional brand endorsements."
          />

          <div className="crpf-swiss-grid mt-10 overflow-hidden rounded-xl sm:grid-cols-2 lg:grid-cols-3 shadow-editorial">
            {partners.map((partner, idx) => (
              <MotionReveal key={partner.id} delay={idx * 0.04} className="crpf-swiss-cell group flex flex-col p-6">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded border border-sage-border bg-sage/60 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-forest">
                    {partner.partnerType.replace(/_/g, ' ')}
                  </span>
                  {partner.isDemo && <DemoBadge label="Placeholder Slot" />}
                </div>
                <div className="mt-4 flex items-center gap-3">
                  {partner.logo?.url ? (
                    <img
                      src={resolveMediaUrl(partner.logo.url) || ''}
                      alt={partner.name}
                      loading="lazy"
                      className="h-11 w-11 rounded border border-sage-border bg-ivory object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-forest text-champagne transition-transform duration-300 group-hover:scale-110">
                      <Handshake className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <h2 className="font-serif text-xl font-semibold text-forest">{partner.name}</h2>
                </div>
                <p className="mt-3 flex-1 text-sm text-ink-muted">{partner.description}</p>
                {partner.websiteUrl && (
                  <div className="mt-4 border-t border-sage-border/70 pt-3">
                    <a
                      href={partner.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="crpf-link-underline text-xs font-semibold text-champagne-dark"
                    >
                      <span>Visit Website</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Partnership Enquiry Form (12-Col Swiss Split) */}
      <section id="collaborate-form" data-theme="ivory" className="border-t border-sage-border bg-sage py-16 text-midnight">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <div className="crpf-swiss-grid overflow-hidden rounded-xl lg:sticky lg:top-24 shadow-editorial">
              <div className="crpf-swiss-cell p-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne-dark">
                  Mandate Tracks
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-forest">
                  Collaboration Models
                </h2>
              </div>
              {[
                { idx: '01', title: 'Sponsored R&D & Consultancy', desc: 'Targeted problem-solving sprints with faculty investigators.' },
                { idx: '02', title: 'Joint Centers of Excellence', desc: 'Co-branded testing & research facilities on CIT campus.' },
                { idx: '03', title: 'Corporate Capacity Building', desc: 'Tailored technical bootcamps in AI, IoT, Cloud & Cyber.' },
                { idx: '04', title: 'CSR & Technology Outreach', desc: 'Audit-ready community engineering deployments.' },
              ].map((m) => (
                <div key={m.idx} className="crpf-swiss-cell flex gap-3 p-5">
                  <span className="text-xs font-bold tracking-widest text-champagne-dark">{m.idx}</span>
                  <div>
                    <p className="text-xs font-bold text-forest">{m.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <MotionReveal>
              <SpotlightCard variant="glass-light" className="p-8 sm:p-10">
                <SectionHeader
                  eyebrow="Collaborate With Us"
                  title="Submit a Partnership Enquiry"
                  subtitle="Share your R&D challenge, corporate training mandate, or CSR collaboration proposal."
                />

                {submittedRef ? (
                  <div role="status" aria-live="polite" className="crpf-success-pop mt-8 rounded-lg border border-emerald-muted/35 bg-sage/60 p-6">
                    <div className="flex items-center gap-2 text-emerald-deep">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-semibold">Partnership Enquiry Recorded</h3>
                    </div>
                    <p className="mt-2 text-sm text-forest">
                      Thank you for reaching out. Our Industry Collaboration team has been notified and will respond shortly.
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
                      Submit another enquiry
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
                      <label htmlFor="col-website">Website</label>
                      <input id="col-website" type="text" tabIndex={-1} autoComplete="off" {...register('websiteUrl')} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="col-org" className="block text-xs font-semibold text-forest">
                          Organisation Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="col-org"
                          type="text"
                          autoComplete="organization"
                          required
                          aria-invalid={Boolean(errors.organizationName)}
                          {...register('organizationName')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.organizationName && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.organizationName.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="col-person" className="block text-xs font-semibold text-forest">
                          Contact Person <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="col-person"
                          type="text"
                          autoComplete="name"
                          required
                          aria-invalid={Boolean(errors.contactPerson)}
                          {...register('contactPerson')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.contactPerson && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.contactPerson.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="col-email" className="block text-xs font-semibold text-forest">
                          Business Email <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="col-email"
                          type="email"
                          autoComplete="email"
                          required
                          aria-invalid={Boolean(errors.businessEmail)}
                          {...register('businessEmail')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.businessEmail && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.businessEmail.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="col-phone" className="block text-xs font-semibold text-forest">
                          Phone Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="col-phone"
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
                        <label htmlFor="col-type" className="block text-xs font-semibold text-forest">
                          Organisation Type <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="col-type"
                          {...register('organizationType')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        >
                          <option value="Industry / Enterprise">Industry / Enterprise</option>
                          <option value="MSME / Startup">MSME / Startup</option>
                          <option value="Academic Institution">Academic Institution</option>
                          <option value="Government / Public Sector">Government / Public Sector</option>
                          <option value="NGO / CSR Foundation">NGO / CSR Foundation</option>
                          <option value="Research Organisation">Research Organisation</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="col-area" className="block text-xs font-semibold text-forest">
                          Area of Collaboration <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="col-area"
                          type="text"
                          placeholder="e.g., Sponsored R&D, Joint Lab, Corporate Training, CSR"
                          required
                          aria-invalid={Boolean(errors.areaOfCollaboration)}
                          {...register('areaOfCollaboration')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.areaOfCollaboration && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.areaOfCollaboration.message}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="col-req" className="block text-xs font-semibold text-forest">
                        Project Requirements &amp; Objectives <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="col-req"
                        rows={4}
                        required
                        aria-invalid={Boolean(errors.requirements)}
                        {...register('requirements')}
                        className="mt-1.5 w-full rounded-md border border-sage-border bg-ivory p-3 text-sm text-forest"
                      />
                      {errors.requirements && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.requirements.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="col-doc" className="block text-xs font-semibold text-forest">
                        Optional Supporting Brief / RFP (PDF, PPTX, or Image, max 10MB)
                      </label>
                      <div className="mt-1.5 flex items-center gap-3">
                        <label
                          htmlFor="col-doc"
                          className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sage-border bg-ivory-alt px-4 py-2.5 text-xs font-semibold text-forest transition-colors hover:bg-sage/60"
                        >
                          <FileUp className="h-4 w-4 text-champagne-dark" aria-hidden="true" />
                          <span>{supportingDoc ? supportingDoc.name : 'Attach Supporting Document'}</span>
                        </label>
                        <input
                          id="col-doc"
                          type="file"
                          accept=".pdf,.ppt,.pptx,.png,.jpg,.jpeg,.webp"
                          className="visually-hidden"
                          onChange={(e) => setSupportingDoc(e.target.files?.[0] || null)}
                        />
                        {supportingDoc && (
                          <button
                            type="button"
                            onClick={() => setSupportingDoc(null)}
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
                          <span>Submitting Proposal...</span>
                        </>
                      ) : (
                        <span>Submit Collaboration Enquiry</span>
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
