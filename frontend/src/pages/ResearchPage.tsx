import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ExternalLink, FileDown, Layers, LayoutGrid, Search } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { ResearchPortfolioItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { CardSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { MotionReveal } from '../components/MotionReveal';
import { StackingCards } from '../components/StackingCards';

const CATEGORY_TABS = [
  { value: 'ALL', label: 'All Outcomes' },
  { value: 'PATENT', label: 'Patents' },
  { value: 'PRODUCT_SOLUTION', label: 'Products & Solutions' },
  { value: 'PUBLICATION', label: 'Research Publications' },
  { value: 'STARTUP', label: 'Incubated Startups' },
  { value: 'SPONSORED_RESEARCH', label: 'Sponsored Research' },
  { value: 'TECHNOLOGY_TRANSFER', label: 'Technology Transfer' },
];

export function ResearchPage() {
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'stack' | 'matrix'>('stack');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['public-research-portfolio'],
    queryFn: () => apiRequest<ResearchPortfolioItem[]>('/public/research'),
  });

  const years = useMemo(() => {
    const set = new Set(items.map((i) => String(i.year)));
    return ['ALL', ...Array.from(set).sort((a, b) => Number(b) - Number(a))];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedType !== 'ALL' && item.recordType !== selectedType) return false;
      if (selectedYear !== 'ALL' && String(item.year) !== selectedYear) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.summary.toLowerCase().includes(q) &&
        !item.contributors.toLowerCase().includes(q) &&
        !item.domainOrVenue.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [items, selectedType, selectedYear, search]);

  return (
    <>
      <SeoHead
        title="Research Outcomes & Impact | Cambrian Research Park Foundation"
        description="Explore approved patents, deployed industrial products, research publications, incubated startups, sponsored research, and technology transfer initiatives."
        canonicalPath="/research"
      />

      <PageHeroBand
        indexCode="04"
        eyebrow="Innovation Portfolio"
        title={
          <>
            Research <span className="crpf-text-electric-shimmer font-bold">Outcomes</span> &amp;{' '}
            <span className="crpf-text-electric-shimmer font-bold">Impact</span>
          </>
        }
        description="Publicly approved patents, deployed solutions, academic publications, startups, and technology transfer initiatives. Confidential IP disclosures remain restricted."
        bottomSlot={
          <search>
            <div className="rounded-2xl border border-platinum/20 bg-sapphire-card/85 p-5 shadow-sapphire backdrop-blur-md">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="md:col-span-2">
                  <label htmlFor="research-search" className="block text-xs font-semibold text-platinum">
                    Search research portfolio
                  </label>
                  <div className="relative mt-1.5">
                    <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-platinum/50" aria-hidden="true" />
                    <input
                      id="research-search"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by title, researcher, domain, or journal..."
                      className="min-h-[44px] w-full rounded-xl border border-platinum/20 bg-midnight/75 pl-9 pr-3 text-sm text-ice placeholder:text-platinum/45 focus:border-electric focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="research-year" className="block text-xs font-semibold text-platinum">
                    Filter by Year
                  </label>
                  <select
                    id="research-year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-platinum/20 bg-midnight/75 px-3 text-sm text-ice focus:border-electric focus:outline-none"
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y === 'ALL' ? 'All Years' : y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-platinum/15 pt-4" role="group" aria-label="Filter by outcome category">
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={selectedType === tab.value}
                    onClick={() => setSelectedType(tab.value)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                      selectedType === tab.value
                        ? 'bg-electric text-ice shadow-sapphire-glow'
                        : 'border border-platinum/20 bg-midnight/60 text-platinum hover:border-electric/50 hover:text-ice'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </search>
        }
      />

      <section data-theme="ivory" className="overflow-x-clip bg-ivory py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-champagne-dark">
              {filtered.length} Approved {filtered.length === 1 ? 'Outcome' : 'Outcomes'}
            </p>
            <div className="inline-flex rounded-full border border-sage-border bg-white p-1 shadow-sm" role="group" aria-label="Research view style">
              <button
                type="button"
                aria-pressed={viewMode === 'stack'}
                onClick={() => setViewMode('stack')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'stack' ? 'bg-midnight text-ice' : 'text-sapphire hover:text-midnight'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sticky Stack</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'matrix'}
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  viewMode === 'matrix' ? 'bg-midnight text-ice' : 'text-sapphire hover:text-midnight'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Matrix View</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <CardSkeleton count={4} />
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-sage-border bg-ivory-card p-12 text-center shadow-editorial">
              <p className="font-serif text-xl font-semibold text-forest">No matching research records</p>
              <p className="mt-2 text-sm text-ink-muted">
                Only client-approved public entries are listed here. Adjust your filters to explore other categories.
              </p>
            </div>
          ) : viewMode === 'stack' ? (
            <StackingCards
              className="mx-auto max-w-4xl"
              items={filtered.map((item, idx) => ({
                id: `${item.recordType}-${item.id}`,
                indexLabel: `0${idx + 1}`,
                eyebrow: `${item.categoryLabel} · ${item.year}`,
                title: item.title,
                description: `${item.summary} (${item.contributors} · ${item.domainOrVenue})`,
                highlight: item.isDemo ? `${item.statusBadge} · Sample` : item.statusBadge,
                tone: (['ivory', 'champagne', 'bronze', 'espresso', 'mocha'] as const)[idx % 5],
                to: `/research/${item.recordType}/${item.slug}`,
                linkLabel: 'View Full Entry',
              }))}
            />
          ) : (
            <div className="crpf-swiss-grid overflow-hidden rounded-xl md:grid-cols-2 shadow-editorial">
              {filtered.map((item, idx) => (
                <MotionReveal key={`${item.recordType}-${item.id}`} delay={idx * 0.04} className="crpf-swiss-cell group border-t-2 border-t-champagne/70 p-7">
                  <article className="flex h-full flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded border border-sage-border bg-sage/65 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-forest">
                      0{idx + 1} · {item.categoryLabel}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-emerald-muted">{item.statusBadge}</span>
                      {item.isDemo && <DemoBadge label="Sample" />}
                    </div>
                  </div>

                  <h2 className="mt-4 font-serif text-2xl font-semibold text-forest transition-colors group-hover:text-emerald-muted">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">{item.summary}</p>

                  <dl className="mt-5 grid gap-2 border-t border-sage-border/70 pt-4 text-xs text-ink-muted sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-forest">Contributors</dt>
                      <dd>{item.contributors}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-forest">Domain / Venue · Year</dt>
                      <dd>{item.domainOrVenue} · {item.year}</dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sage-border/70 pt-4">
                    <Link
                      to={`/research/${item.recordType}/${item.slug}`}
                      className="crpf-link-underline text-xs font-bold uppercase tracking-wider text-champagne-dark hover:text-forest"
                    >
                      <span>View Full Entry</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                    <div className="flex items-center gap-3">
                      {item.documentUrl && (
                        <a
                          href={resolveMediaUrl(item.documentUrl) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="crpf-link-underline text-xs font-semibold text-forest hover:text-emerald-muted"
                        >
                          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Public Brief</span>
                        </a>
                      )}
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="crpf-link-underline text-xs font-semibold text-emerald-muted hover:text-forest"
                        >
                          <span>Reference</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                  </article>
                </MotionReveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
