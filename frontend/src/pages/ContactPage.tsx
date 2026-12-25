import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone } from 'lucide-react';
import { apiRequest, ApiError } from '../services/api';
import { WebsiteSettings } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { SectionHeader } from '../components/SectionHeader';
import { MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';
import { CtaButton } from '../components/CtaButton';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email address is required'),
  phone: z.string().trim().max(20).optional(),
  department: z.string().trim().min(2),
  subject: z.string().trim().min(3, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
  websiteUrl: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { settings } = useOutletContext<{ settings?: WebsiteSettings }>();
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: 'onBlur',
    defaultValues: { department: 'Directorate & General Governance' },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmitError(null);
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/public/contact-enquiries', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSubmittedRef(res.referenceNumber);
      reset();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Failed to send your enquiry.');
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us | Cambrian Research Park Foundation"
        description="Official institutional contact details, department desks, campus location map at Cambridge Institute of Technology Bangalore, and enquiry form."
        canonicalPath="/contact"
      />

      <PageHeroBand
        indexCode="09"
        eyebrow="Get In Touch"
        title={
          <>
            Contact <span className="crpf-text-electric-shimmer font-bold">Cambrian Research Park</span> Foundation
          </>
        }
        description="Reach out to our Directorate, Industry Partnerships desk, Startup Incubation cell, or Capacity Building team."
      />

      <section data-theme="ivory" className="bg-ivory py-16 text-midnight">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Verified Campus & Department Swiss Ledger */}
          <div className="space-y-6 lg:col-span-5">
            <MotionReveal>
              <div className="crpf-swiss-grid overflow-hidden rounded-xl shadow-editorial">
                <div className="crpf-swiss-cell p-6">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-champagne-dark">
                    Campus &amp; Official Desks
                  </span>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                    Directory &amp; Channels
                  </h2>
                </div>

                <div className="crpf-swiss-cell flex items-start gap-3 p-5 text-sm text-ink-muted">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-champagne-dark" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-forest">Institutional Address</p>
                    <p className="mt-0.5 text-xs leading-relaxed">
                      {settings?.contactAddress ||
                        'Cambridge Institute of Technology Campus, Bangalore, Karnataka — 560036'}
                    </p>
                  </div>
                </div>

                <div className="crpf-swiss-cell flex items-start gap-3 p-5 text-sm text-ink-muted">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-champagne-dark" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-forest">Official Email Channels</p>
                    <ul className="mt-1.5 space-y-1 text-xs">
                      <li>
                        Directorate:{' '}
                        <a href={`mailto:${settings?.directorEmail || 'director@crpf.cit.edu.in'}`} className="crpf-link-underline font-semibold text-champagne-dark">
                          {settings?.directorEmail || 'director@crpf.cit.edu.in'}
                        </a>
                      </li>
                      <li>
                        Industry:{' '}
                        <a href={`mailto:${settings?.industryEmail || 'industry@crpf.cit.edu.in'}`} className="crpf-link-underline font-semibold text-champagne-dark">
                          {settings?.industryEmail || 'industry@crpf.cit.edu.in'}
                        </a>
                      </li>
                      <li>
                        Incubation:{' '}
                        <a href={`mailto:${settings?.incubateEmail || 'incubate@crpf.cit.edu.in'}`} className="crpf-link-underline font-semibold text-champagne-dark">
                          {settings?.incubateEmail || 'incubate@crpf.cit.edu.in'}
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>

                {settings?.contactPhone && (
                  <div className="crpf-swiss-cell flex items-start gap-3 p-5 text-xs text-ink-muted">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-champagne-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-forest">Phone</p>
                      <p className="mt-0.5">{settings.contactPhone}</p>
                    </div>
                  </div>
                )}

                {settings?.businessHours && (
                  <div className="crpf-swiss-cell flex items-start gap-3 p-5 text-xs text-ink-muted">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-dark" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-forest">Office Hours</p>
                      <p className="mt-0.5">{settings.businessHours}</p>
                    </div>
                  </div>
                )}
              </div>
            </MotionReveal>

            {settings?.departmentContactsJson && settings.departmentContactsJson.length > 0 && (
              <MotionReveal delay={0.06}>
                <div className="crpf-swiss-grid overflow-hidden rounded-xl shadow-editorial">
                  <div className="crpf-swiss-cell px-5 py-4">
                    <h2 className="font-serif text-xl font-semibold text-forest">Department-Specific Contacts</h2>
                  </div>
                  {settings.departmentContactsJson.map((d) => (
                    <div key={d.department} className="crpf-swiss-cell px-5 py-3.5 text-xs">
                      <p className="font-bold text-forest">{d.department}</p>
                      {d.lead && <p className="mt-0.5 text-ink-muted">{d.lead}</p>}
                      <a href={`mailto:${d.email}`} className="crpf-link-underline mt-1 font-semibold text-champagne-dark">
                        {d.email}
                      </a>
                    </div>
                  ))}
                </div>
              </MotionReveal>
            )}

            <MotionReveal delay={0.1}>
              <div className="overflow-hidden rounded-xl border border-sage-border bg-ivory-card shadow-editorial">
                <iframe
                  title="Cambridge Institute of Technology Campus Map"
                  src={
                    settings?.googleMapsEmbedUrl ||
                    'https://www.google.com/maps?q=Cambridge+Institute+of+Technology+Bangalore+560036&output=embed'
                  }
                  width="600"
                  height="280"
                  loading="lazy"
                  className="h-64 w-full border-0"
                />
              </div>
            </MotionReveal>
          </div>

          {/* General Enquiry Form */}
          <div className="lg:col-span-7">
            <MotionReveal delay={0.06}>
              <SpotlightCard variant="glass-light" className="p-8 sm:p-10">
                <SectionHeader
                  eyebrow="Direct Message"
                  title="Send an Institutional Enquiry"
                  subtitle="Every submission is saved securely and routed to the appropriate CRPF desk."
                />

                {submittedRef ? (
                  <div role="status" aria-live="polite" className="crpf-success-pop mt-8 rounded-lg border border-emerald-muted/35 bg-sage/60 p-6">
                    <div className="flex items-center gap-2 text-emerald-deep">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-semibold">Enquiry Received</h3>
                    </div>
                    <p className="mt-2 text-sm text-forest">
                      Thank you for contacting Cambrian Research Park Foundation. Your message has been logged.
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
                      Send another enquiry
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
                      <label htmlFor="cnt-website">Website</label>
                      <input id="cnt-website" type="text" tabIndex={-1} autoComplete="off" {...register('websiteUrl')} />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="cnt-name" className="block text-xs font-semibold text-forest">
                          Full Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="cnt-name"
                          type="text"
                          autoComplete="name"
                          required
                          aria-invalid={Boolean(errors.name)}
                          {...register('name')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                        {errors.name && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.name.message}</p>}
                      </div>

                      <div>
                        <label htmlFor="cnt-email" className="block text-xs font-semibold text-forest">
                          Email Address <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="cnt-email"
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
                        <label htmlFor="cnt-phone" className="block text-xs font-semibold text-forest">
                          Phone Number (Optional)
                        </label>
                        <input
                          id="cnt-phone"
                          type="tel"
                          autoComplete="tel"
                          {...register('phone')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        />
                      </div>

                      <div>
                        <label htmlFor="cnt-dept" className="block text-xs font-semibold text-forest">
                          Target Department
                        </label>
                        <select
                          id="cnt-dept"
                          {...register('department')}
                          className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                        >
                          <option value="Directorate & General Governance">Directorate &amp; General Governance</option>
                          <option value="Industry Consultancy & Sponsored Research">Industry Consultancy &amp; Sponsored Research</option>
                          <option value="Startup Incubation Cell">Startup Incubation Cell</option>
                          <option value="Training & Capacity Building">Training &amp; Capacity Building</option>
                          <option value="Technology Transfer & IP">Technology Transfer &amp; IP</option>
                          <option value="CSR & Community Outreach">CSR &amp; Community Outreach</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="cnt-subject" className="block text-xs font-semibold text-forest">
                        Subject <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="cnt-subject"
                        type="text"
                        required
                        aria-invalid={Boolean(errors.subject)}
                        {...register('subject')}
                        className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
                      />
                      {errors.subject && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.subject.message}</p>}
                    </div>

                    <div>
                      <label htmlFor="cnt-msg" className="block text-xs font-semibold text-forest">
                        Message <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="cnt-msg"
                        rows={5}
                        required
                        aria-invalid={Boolean(errors.message)}
                        {...register('message')}
                        className="mt-1.5 w-full rounded-md border border-sage-border bg-ivory p-3 text-sm text-forest"
                      />
                      {errors.message && <p className="crpf-validation-msg mt-1 text-xs text-red-600">{errors.message.message}</p>}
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
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <span>Send Enquiry</span>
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
