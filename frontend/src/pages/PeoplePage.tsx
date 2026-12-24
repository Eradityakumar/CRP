import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Search, UserCheck } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../services/api';
import { TeamMember } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageHeroBand } from '../components/PageHeroBand';
import { CardSkeleton } from '../components/Skeletons';
import { DemoBadge } from '../components/DemoBadge';
import { MotionReveal } from '../components/MotionReveal';
import { SpotlightCard } from '../components/SpotlightCard';

const CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'All Profiles' },
  { value: 'DIRECTOR', label: 'Directors' },
  { value: 'DEPARTMENT_HEAD', label: 'Department Heads' },
  { value: 'RESEARCH_FACULTY', label: 'Research Faculty' },
  { value: 'IAB_MEMBER', label: 'Industry Advisory Board' },
  { value: 'INDUSTRY_EXPERT', label: 'Industry Experts' },
  { value: 'MENTOR', label: 'Mentors' },
];

export function PeoplePage() {
  const [category, setCategory] = useState('ALL');
  const [department, setDepartment] = useState('ALL');
  const [expertise, setExpertise] = useState('ALL');
  const [searchText, setSearchText] = useState('');

  const { data: allMembers = [], isLoading } = useQuery({
    queryKey: ['public-people'],
    queryFn: () => apiRequest<TeamMember[]>('/public/people'),
  });

  const departments = useMemo(() => {
    const set = new Set(allMembers.map((m) => m.department).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [allMembers]);

  const expertiseList = useMemo(() => {
    const set = new Set<string>();
    for (const m of allMembers) {
      for (const e of m.expertiseJson || []) set.add(e);
    }
    return ['ALL', ...Array.from(set).sort()];
  }, [allMembers]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allMembers.filter((m) => {
      if (category !== 'ALL' && m.category !== category) return false;
      if (department !== 'ALL' && m.department !== department) return false;
      if (expertise !== 'ALL' && !(m.expertiseJson || []).includes(expertise)) return false;
      if (
        q &&
        !m.fullName.toLowerCase().includes(q) &&
        !m.designation.toLowerCase().includes(q) &&
        !m.department.toLowerCase().includes(q) &&
        !m.bio.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allMembers, category, department, expertise, searchText]);

  return (
    <>
      <SeoHead
        title="People & Expertise | Cambrian Research Park Foundation"
        description="Directory of CRPF leadership, department heads, research faculty, Industry Advisory Board members, industry experts, and startup mentors."
        canonicalPath="/people"
      />

      <PageHeroBand
        theme="dark"
        indexCode="03"
        eyebrow="Our People"
        title={
          <>
            People &amp; <span className="crpf-text-electric-shimmer">Expertise</span> Directory
          </>
        }
        description="Researchers, academic department heads, Industry Advisory Board leaders, and startup mentors guiding CRPF initiatives."
        bottomSlot={
          <search>
            <div className="rounded-2xl border border-platinum/20 bg-sapphire-card/85 p-5 shadow-editorial-lg backdrop-blur-xl">
              <div className="grid gap-4 md:grid-cols-4">
                <div className="md:col-span-2">
                  <label htmlFor="people-search" className="block text-xs font-semibold text-platinum">
                    Search directory
                  </label>
                  <div className="relative mt-1.5">
                    <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" aria-hidden="true" />
                    <input
                      id="people-search"
                      type="search"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search by name, designation, or bio..."
                      className="min-h-[44px] w-full rounded-xl border border-ice-border pl-9 pr-3 text-sm text-midnight"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="people-dept" className="block text-xs font-semibold text-platinum">
                    Department
                  </label>
                  <select
                    id="people-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-ice-border bg-white px-3 text-sm text-midnight"
                  >
                    {departments.map((d) => (
                      <option key={d} value={d}>
                        {d === 'ALL' ? 'All Departments' : d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="people-exp" className="block text-xs font-semibold text-platinum">
                    Area of Expertise
                  </label>
                  <select
                    id="people-exp"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-ice-border bg-white px-3 text-sm text-midnight"
                  >
                    {expertiseList.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex === 'ALL' ? 'All Expertise Areas' : ex}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-platinum/15 pt-4" role="group" aria-label="Filter by role category">
                {CATEGORY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={category === opt.value}
                    onClick={() => setCategory(opt.value)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${
                      category === opt.value
                        ? 'bg-electric text-ice shadow-electric-glow'
                        : 'border border-platinum/25 bg-midnight/70 text-platinum hover:border-electric/60 hover:text-ice'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </search>
        }
      />

      <section data-theme="ivory" className="bg-ice py-16 text-midnight">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <CardSkeleton count={8} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-ice-border bg-white p-12 text-center shadow-editorial">
              <p className="font-display text-xl font-bold text-midnight">No matching profiles found</p>
              <p className="mt-2 text-sm text-ink-muted">
                Try clearing one of the active filters or searching a different keyword.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('ALL');
                  setDepartment('ALL');
                  setExpertise('ALL');
                  setSearchText('');
                }}
                className="mt-4 rounded-full bg-midnight px-5 py-2 text-xs font-bold text-ice hover:bg-sapphire"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((person, idx) => (
                <MotionReveal key={person.id} delay={idx * 0.03} className="h-full">
                  <SpotlightCard tilt variant="light" data-cursor="Profile" className="group h-full overflow-hidden">
                    <div data-cursor-view="View" className="relative h-56 overflow-hidden bg-sapphire-deep">
                      {person.photo?.url ? (
                        <img
                          src={resolveMediaUrl(person.photo.url) || ''}
                          alt={person.photo.altText || person.fullName}
                          loading="lazy"
                          className="crpf-portrait-mono h-full w-full object-cover group-hover:scale-105"
                        />
                      ) : (
                        <div className="crpf-portrait-mono flex h-full w-full items-center justify-center bg-gradient-to-br from-midnight via-sapphire to-electric/35">
                          <UserCheck className="h-16 w-16 text-platinum/60 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                        </div>
                      )}
                      <span className="absolute left-3 top-3 rounded-full border border-platinum/25 bg-midnight/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-platinum backdrop-blur-md">
                        {idx < 9 ? `0${idx + 1}` : idx + 1}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      {person.isDemo && (
                        <div className="mb-2">
                          <DemoBadge label="Sample Slot" />
                        </div>
                      )}
                      <h2 className="font-display text-lg font-bold text-midnight">{person.fullName}</h2>
                      <p className="mt-1 text-xs font-bold text-electric-dark">{person.designation}</p>
                      <p className="mt-1 text-xs text-ink-muted">{person.department}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(person.expertiseJson || []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-ice-border bg-ice px-2.5 py-0.5 text-[10px] font-semibold text-sapphire"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="mt-auto border-t border-ice-border pt-4">
                        <Link
                          to={`/people/${person.slug}`}
                          className="crpf-link-underline text-xs font-bold text-electric-dark hover:text-midnight"
                        >
                          <span>View Full Profile</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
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
