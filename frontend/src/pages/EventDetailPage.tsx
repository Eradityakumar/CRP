import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, ExternalLink, MapPin } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { EventItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal } from '../components/MotionReveal';

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['public-event-detail', slug],
    queryFn: () => apiRequest<EventItem>(`/public/events/${slug}`),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-forest">Event Not Found</h1>
        <Link to="/news-events" className="crpf-link-underline mt-4 text-sm font-semibold text-champagne-dark">
          ← Back to News &amp; Events
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${event.title} | CRPF Events`}
        description={event.description.slice(0, 155)}
        canonicalPath={`/news-events/events/${event.slug}`}
      />

      <PageHeroBand
        indexCode={event.eventType}
        eyebrow={event.isPast ? 'Past Event' : 'Upcoming Event'}
        topBreadcrumb={
          <Link
            to="/news-events"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>Back to News &amp; Events</span>
          </Link>
        }
        title={event.title}
        rightSlot={
          <div className="divide-y divide-platinum/15 overflow-hidden rounded-2xl border border-platinum/20 bg-sapphire-card/85 shadow-sapphire backdrop-blur-md">
            <div className="flex items-start gap-3 p-4">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-platinum/70">Date</span>
                <span className="text-sm font-semibold text-ice">
                  {new Date(event.startDate).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-glow" aria-hidden="true" />
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-platinum/70">Venue</span>
                <span className="text-sm font-semibold text-ice">{event.venue}</span>
              </div>
            </div>
          </div>
        }
      />

      <section className="bg-ivory py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-sage-border bg-ivory-card p-8 sm:p-10 shadow-editorial">
            {event.isDemo && (
              <div className="mb-5">
                <DemoBadge />
              </div>
            )}

            {event.coverImage?.url && (
              <ImageReveal className="mb-6 overflow-hidden rounded-lg border border-champagne/30">
                <img
                  src={resolveMediaUrl(event.coverImage.url) || ''}
                  alt={event.coverImage.altText || event.title}
                  className="aspect-[16/9] w-full rounded-lg object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </ImageReveal>
            )}

            <div className="whitespace-pre-line text-base leading-relaxed text-ink-muted">
              {event.description}
            </div>

            {event.registrationUrl && (
              <div className="mt-8 border-t border-sage-border/70 pt-6">
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="crpf-cta-btn crpf-cta-navy px-5 py-3 text-sm font-bold"
                >
                  <span>Register for Event</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
