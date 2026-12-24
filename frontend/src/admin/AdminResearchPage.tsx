import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { PublishStatus } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminMediaPicker } from './AdminMediaPicker';
import { DemoBadge } from '../components/DemoBadge';

type ResearchTab = 'projects' | 'patents' | 'publications' | 'startups';

export function AdminResearchPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<ResearchTab>('projects');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-research', tab],
    queryFn: () => apiRequest<Record<string, unknown>[]>(`/admin/${tab}?limit=100`),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => {
      const id = payload.id as string | undefined;
      const body = { ...payload };
      delete body.id;
      delete body.image;
      delete body.publicDocument;
      delete body.vertical;
      delete body.leadResearcher;
      delete body.logo;
      delete body.createdAt;
      delete body.updatedAt;
      return id
        ? apiRequest(`/admin/${tab}/${id}`, { method: 'PUT', body: JSON.stringify(body) })
        : apiRequest(`/admin/${tab}`, { method: 'POST', body: JSON.stringify(body) });
    },
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-research', tab] });
      qc.invalidateQueries({ queryKey: ['public-research-portfolio'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/${tab}/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteId(null);
      qc.invalidateQueries({ queryKey: ['admin-research', tab] });
    },
  });

  const openNew = () => {
    if (tab === 'projects') {
      setEditing({
        title: '',
        summary: '',
        description: '',
        category: 'SPONSORED_RESEARCH',
        year: 2026,
        projectStatus: 'Ongoing',
        researchersText: '',
        clientName: '',
        fundingAgency: '',
        externalUrl: '',
        confidentialNotes: '',
        status: 'DRAFT',
        isDemo: false,
      });
    } else if (tab === 'patents') {
      setEditing({
        title: '',
        summary: '',
        inventorsText: '',
        applicationNumber: '',
        patentStatus: 'Filed',
        filingYear: 2026,
        domain: '',
        externalUrl: '',
        confidentialIpDetails: '',
        status: 'DRAFT',
        isDemo: false,
      });
    } else if (tab === 'publications') {
      setEditing({
        title: '',
        abstract: '',
        authorsText: '',
        journalOrConference: '',
        year: 2026,
        doiOrUrl: '',
        impactFactor: '',
        status: 'DRAFT',
        isDemo: false,
      });
    } else {
      setEditing({
        name: '',
        tagline: '',
        description: '',
        foundersText: '',
        domain: '',
        stage: 'Pre-Incubation',
        foundedYear: 2026,
        fundingSummary: '',
        websiteUrl: '',
        status: 'DRAFT',
        isDemo: false,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Research Outcomes &amp; Startups CMS</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Manage projects, patents, publications, and incubated startups. Confidential IP notes are strictly excluded from public APIs.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal"
        >
          <Plus className="h-4 w-4" />
          <span>Add Entry</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-sage-border pb-3">
        {[
          { id: 'projects', label: 'Research Projects & Solutions' },
          { id: 'patents', label: 'Patents' },
          { id: 'publications', label: 'Publications' },
          { id: 'startups', label: 'Incubated Startups' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id as ResearchTab);
              setEditing(null);
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-bold ${
              tab === t.id ? 'bg-navy text-white' : 'bg-ivory-card text-navy border border-sage-border'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate(editing);
          }}
          className="rounded-xl border border-teal/30 bg-ivory-card p-6 shadow-editorial space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy">
                {tab === 'startups' ? 'Startup Name' : 'Title'}
              </label>
              <input
                required
                value={String(editing.title ?? editing.name ?? '')}
                onChange={(e) =>
                  setEditing(
                    tab === 'startups'
                      ? { ...editing, name: e.target.value }
                      : { ...editing, title: e.target.value }
                  )
                }
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy">Publish Status</label>
              <select
                value={String(editing.status || 'DRAFT')}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as PublishStatus })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            {tab === 'projects' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Category</label>
                  <select
                    value={String(editing.category || 'SPONSORED_RESEARCH')}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm"
                  >
                    <option value="SPONSORED_RESEARCH">Sponsored Research</option>
                    <option value="PRODUCT_SOLUTION">Product / Deployed Solution</option>
                    <option value="TECHNOLOGY_TRANSFER">Technology Transfer</option>
                    <option value="APPLIED_RESEARCH">Applied Research</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Researchers</label>
                  <input required value={String(editing.researchersText || '')} onChange={(e) => setEditing({ ...editing, researchersText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Year</label>
                  <input type="number" required value={Number(editing.year || 2026)} onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Project Status</label>
                  <input required value={String(editing.projectStatus || 'Ongoing')} onChange={(e) => setEditing({ ...editing, projectStatus: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}

            {tab === 'patents' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Inventors</label>
                  <input required value={String(editing.inventorsText || '')} onChange={(e) => setEditing({ ...editing, inventorsText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Domain</label>
                  <input required value={String(editing.domain || '')} onChange={(e) => setEditing({ ...editing, domain: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Filing Year</label>
                  <input type="number" required value={Number(editing.filingYear || 2026)} onChange={(e) => setEditing({ ...editing, filingYear: Number(e.target.value) })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Patent Status</label>
                  <input required value={String(editing.patentStatus || 'Filed')} onChange={(e) => setEditing({ ...editing, patentStatus: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}

            {tab === 'publications' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Authors</label>
                  <input required value={String(editing.authorsText || '')} onChange={(e) => setEditing({ ...editing, authorsText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Journal / Conference</label>
                  <input required value={String(editing.journalOrConference || '')} onChange={(e) => setEditing({ ...editing, journalOrConference: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Publication Year</label>
                  <input type="number" required value={Number(editing.year || 2026)} onChange={(e) => setEditing({ ...editing, year: Number(e.target.value) })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">DOI / External Link</label>
                  <input value={String(editing.doiOrUrl || '')} onChange={(e) => setEditing({ ...editing, doiOrUrl: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}

            {tab === 'startups' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Tagline</label>
                  <input required value={String(editing.tagline || '')} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Founders</label>
                  <input required value={String(editing.foundersText || '')} onChange={(e) => setEditing({ ...editing, foundersText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Domain</label>
                  <input required value={String(editing.domain || '')} onChange={(e) => setEditing({ ...editing, domain: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Stage</label>
                  <input required value={String(editing.stage || '')} onChange={(e) => setEditing({ ...editing, stage: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}
          </div>

          {tab === 'projects' && (
            <div>
              <label className="block text-xs font-semibold text-navy">Public Summary</label>
              <textarea required rows={2} value={String(editing.summary || '')} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm" />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy">
              {tab === 'patents' ? 'Public Abstract / Summary' : tab === 'publications' ? 'Abstract' : 'Full Public Description'}
            </label>
            <textarea
              required
              rows={3}
              value={String(editing.description ?? editing.abstract ?? editing.summary ?? '')}
              onChange={(e) => {
                if (tab === 'patents') setEditing({ ...editing, summary: e.target.value });
                else if (tab === 'publications') setEditing({ ...editing, abstract: e.target.value });
                else setEditing({ ...editing, description: e.target.value });
              }}
              className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm"
            />
          </div>

          {(tab === 'projects' || tab === 'patents') && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5">
              <label className="block text-xs font-bold text-amber-900">
                Confidential IP / Internal Notes (Never Exposed on Public Website)
              </label>
              <textarea
                rows={2}
                value={String(editing.confidentialNotes ?? editing.confidentialIpDetails ?? '')}
                onChange={(e) =>
                  setEditing(
                    tab === 'projects'
                      ? { ...editing, confidentialNotes: e.target.value }
                      : { ...editing, confidentialIpDetails: e.target.value }
                  )
                }
                className="mt-1 w-full rounded border border-amber-300 bg-ivory-card p-2 text-xs"
              />
            </div>
          )}

          {tab !== 'startups' && (
            <AdminMediaPicker
              label="Public Document (Optional PDF Whitepaper / Abstract)"
              allowedTypes="document"
              onUploaded={(asset) => setEditing({ ...editing, publicDocumentId: asset.id })}
            />
          )}

          <label className="flex items-center gap-2 text-xs font-semibold text-navy">
            <input
              type="checkbox"
              checked={Boolean(editing.isDemo)}
              onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
              className="h-4 w-4 accent-teal"
            />
            <span>Flag as Demonstration Record (Pending Verification)</span>
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="rounded border border-sage-border px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white hover:bg-navy">
              {saveMutation.isPending ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-ink-muted">Loading entries...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
              <tr>
                <th className="p-4 font-semibold">Title / Name</th>
                <th className="p-4 font-semibold">Year</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {items.map((item) => (
                <tr key={String(item.id)}>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy">{String(item.title || item.name)}</span>
                      {Boolean(item.isDemo) && <DemoBadge label="Sample" />}
                    </div>
                  </td>
                  <td className="p-4">{String(item.year || item.filingYear || item.foundedYear)}</td>
                  <td className="p-4">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${item.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-800' : 'bg-sage/60 text-ink-muted'}`}>
                      {String(item.status)}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2">
                      <button type="button" onClick={() => setEditing(item)} className="rounded border p-1.5 text-navy hover:bg-ivory-alt" aria-label="Edit">
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDeleteId(String(item.id))} className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Research Record?"
        message="This action permanently deletes the selected record from PostgreSQL."
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
