import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, FileDown } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { PageSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';

export function ResearchDetailPage() {
  const { type, slug } = useParams<{ type: string; slug: string }>();

  const { data: record, isLoading, isError } = useQuery({
    queryKey: ['public-research-detail', type, slug],
    queryFn: () => apiRequest<Record<string, unknown>>(`/public/research/${type}/${slug}`),
    enabled: Boolean(type && slug),
  });

  if (isLoading) return <PageSkeleton />;
  if (isError || !record) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-forest">Research Entry Not Found</h1>
        <Link to="/research" className="crpf-link-underline mt-4 text-sm font-semibold text-champagne-dark">
          ← Back to Research Portfolio
        </Link>
      </div>
    );
  }

  const title = String(record.title || record.name || 'Research Entry');
  const description = String(record.description || record.abstract || record.summary || record.tagline || '');
  const year = Number(record.year || record.filingYear || record.foundedYear || 2026);
  const publicDoc = record.publicDocument as { url?: string; originalName?: string } | undefined;
  const externalUrl = (record.externalUrl || record.doiOrUrl || record.websiteUrl) as string | undefined;
  const isDemo = Boolean(record.isDemo);

  return (
    <>
      <SeoHead
        title={`${title} | CRPF Research Portfolio`}
        description={description.slice(0, 155)}
        canonicalPath={`/research/${type}/${slug}`}
      />

      <PageHeroBand
        indexCode={`Portfolio · ${year}`}
        eyebrow={String(record.recordType || type).replace(/_/g, ' ')}
        topBreadcrumb={
          <Link
            to="/research"
            className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-electric-glow hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
            <span>Back to Research &amp; Impact</span>
          </Link>
        }
        title={title}
        description={
          record.tagline || record.summary
            ? String(record.tagline || record.summary)
            : undefined
        }
      />

      <section className="bg-ivory py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Sticky Metadata Ledger */}
          <div className="lg:col-span-4">
            <div className="crpf-swiss-grid overflow-hidden rounded-xl lg:sticky lg:top-24 shadow-editorial">
              {isDemo && (
                <div className="crpf-swiss-cell px-5 py-3">
                  <DemoBadge />
                </div>
              )}
              {Boolean(record.researchersText || record.inventorsText || record.authorsText || record.foundersText) && (
                <div className="crpf-swiss-cell p-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-dark">
                    Researchers / Contributors
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-forest">
                    {String(record.researchersText || record.inventorsText || record.authorsText || record.foundersText)}
                  </span>
                </div>
              )}
              {Boolean(record.domain || record.journalOrConference || record.clientName || record.fundingAgency) && (
                <div className="crpf-swiss-cell p-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-dark">
                    Domain / Publication / Sponsor
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-forest">
                    {String(record.domain || record.journalOrConference || record.clientName || record.fundingAgency)}
                  </span>
                </div>
              )}
              {Boolean(record.projectStatus || record.patentStatus || record.stage) && (
                <div className="crpf-swiss-cell p-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-dark">
                    Status / Stage
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-emerald-muted">
                    {String(record.projectStatus || record.patentStatus || record.stage)}
                  </span>
                </div>
              )}
              {Boolean(record.applicationNumber || record.deploymentLocation || record.impactFactor) && (
                <div className="crpf-swiss-cell p-5">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-champagne-dark">
                    Reference Metadata
                  </span>
                  <span className="mt-1.5 block text-sm font-semibold text-forest">
                    {String(record.applicationNumber || record.deploymentLocation || `IF: ${record.impactFactor}`)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Overview & Downloads */}
          <div className="rounded-xl border border-sage-border bg-ivory-card p-8 sm:p-10 lg:col-span-8 shadow-editorial">
            <h2 className="font-serif text-2xl font-semibold text-forest">Public Overview</h2>
            <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-muted">{description}</p>

            {(publicDoc?.url || externalUrl) && (
              <div className="mt-8 flex flex-wrap gap-4 border-t border-sage-border/70 pt-6">
                {publicDoc?.url && (
                  <a
                    href={resolveMediaUrl(publicDoc.url) || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="crpf-cta-btn crpf-cta-navy px-4 py-2.5 text-sm font-semibold"
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Download Public Document ({publicDoc.originalName || 'PDF'})</span>
                  </a>
                )}
                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="crpf-cta-btn crpf-cta-outline px-4 py-2.5 text-sm font-semibold"
                  >
                    <span>External Reference Link</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
