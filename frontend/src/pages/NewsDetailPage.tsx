import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { NewsItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { ImageReveal } from '../components/MotionReveal';

export function NewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['public-news-detail', slug],
    queryFn: () => apiRequest<NewsItem>(`/public/news/${slug}`),
    enabled: Boolean(slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-forest">Announcement Not Found</h1>
        <Link to="/news-events" className="crpf-link-underline mt-4 text-sm font-semibold text-champagne-dark">
          ← Back to News &amp; Events
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${item.title} | CRPF News`}
        description={item.summary}
        canonicalPath={`/news-events/news/${item.slug}`}
      />

      <PageHeroBand
        indexCode={item.category}
        eyebrow={
          item.publishedAt
            ? new Date(item.publishedAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : 'Institutional Announcement'
        }
        topBreadcrumb={
          <Link
            to="/news-events"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>Back to News &amp; Events</span>
          </Link>
        }
        title={item.title}
        description={item.authorName ? `By ${item.authorName}` : undefined}
      />

      <section className="bg-ivory py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-sage-border bg-ivory-card p-8 sm:p-10 shadow-editorial">
            {item.isDemo && (
              <div className="mb-5">
                <DemoBadge />
              </div>
            )}

            {item.coverImage?.url && (
              <ImageReveal className="mb-8 overflow-hidden rounded-lg border border-champagne/30">
                <img
                  src={resolveMediaUrl(item.coverImage.url) || ''}
                  alt={item.coverImage.altText || item.title}
                  className="aspect-[16/9] w-full rounded-lg object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </ImageReveal>
            )}

            <p className="border-l-2 border-champagne pl-4 font-serif text-xl font-medium leading-relaxed text-forest">
              {item.summary}
            </p>
            <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-ink-muted">
              {item.content}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
