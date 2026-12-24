import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { PublishStatus } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminMediaPicker } from './AdminMediaPicker';
import { DemoBadge } from '../components/DemoBadge';

type EcoTab = 'partners' | 'news' | 'events' | 'gallery';

export function AdminEcosystemPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<EcoTab>('partners');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-ecosystem', tab],
    queryFn: () => apiRequest<Record<string, unknown>[]>(`/admin/${tab}?limit=100`),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => {
      const id = payload.id as string | undefined;
      const body = { ...payload };
      delete body.id;
      delete body.logo;
      delete body.coverImage;
      delete body.mediaAsset;
      delete body.createdAt;
      delete body.updatedAt;
      if (tab === 'events') {
        body.startDate = new Date(String(body.startDate)).toISOString();
        body.endDate = body.endDate ? new Date(String(body.endDate)).toISOString() : null;
      }
      return id
        ? apiRequest(`/admin/${tab}/${id}`, { method: 'PUT', body: JSON.stringify(body) })
        : apiRequest(`/admin/${tab}`, { method: 'POST', body: JSON.stringify(body) });
    },
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-ecosystem', tab] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/${tab}/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteId(null);
      qc.invalidateQueries({ queryKey: ['admin-ecosystem', tab] });
    },
  });

  const openNew = () => {
    if (tab === 'partners') {
      setEditing({ name: '', partnerType: 'INDUSTRY', description: '', websiteUrl: '', displayOrder: 0, status: 'DRAFT', isDemo: false });
    } else if (tab === 'news') {
      setEditing({ title: '', category: 'Institutional Update', summary: '', content: '', authorName: 'CRPF Editorial Desk', status: 'DRAFT', isDemo: false });
    } else if (tab === 'events') {
      setEditing({ title: '', eventType: 'Workshop', description: '', venue: 'CIT Campus, Bangalore', startDate: new Date().toISOString().slice(0, 16), isPast: false, status: 'DRAFT', isDemo: false });
    } else {
      setEditing({ title: '', albumName: 'Campus Facilities', category: 'Research Labs', caption: '', mediaAssetId: '', displayOrder: 0, status: 'DRAFT', isDemo: false });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Partners, News, Events &amp; Gallery CMS</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Publish institutional announcements, event schedules, verified partner logos, and facility photographs.
          </p>
        </div>
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal">
          <Plus className="h-4 w-4" />
          <span>Add Item</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-sage-border pb-3">
        {[
          { id: 'partners', label: 'Partners' },
          { id: 'news', label: 'News & Announcements' },
          { id: 'events', label: 'Events' },
          { id: 'gallery', label: 'Media Gallery' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id as EcoTab);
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
              <label className="block text-xs font-semibold text-navy">{tab === 'partners' ? 'Partner Name' : 'Title'}</label>
              <input
                required
                value={String(editing.title ?? editing.name ?? '')}
                onChange={(e) =>
                  setEditing(tab === 'partners' ? { ...editing, name: e.target.value } : { ...editing, title: e.target.value })
                }
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy">Publish Status</label>
              <select value={String(editing.status || 'DRAFT')} onChange={(e) => setEditing({ ...editing, status: e.target.value as PublishStatus })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            {tab === 'partners' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Partner Type</label>
                  <select value={String(editing.partnerType || 'INDUSTRY')} onChange={(e) => setEditing({ ...editing, partnerType: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                    <option value="INDUSTRY">Industry</option>
                    <option value="ACADEMIC">Academic</option>
                    <option value="GOVERNMENT">Government</option>
                    <option value="RESEARCH_INSTITUTE">Research Institute</option>
                    <option value="STARTUP_ECOSYSTEM">Startup Ecosystem</option>
                    <option value="CSR">CSR</option>
                    <option value="INTERNATIONAL">International</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Website URL</label>
                  <input value={String(editing.websiteUrl || '')} onChange={(e) => setEditing({ ...editing, websiteUrl: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}

            {tab === 'news' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Category</label>
                  <input required value={String(editing.category || '')} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Author</label>
                  <input value={String(editing.authorName || '')} onChange={(e) => setEditing({ ...editing, authorName: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}

            {tab === 'events' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Event Type</label>
                  <input required value={String(editing.eventType || '')} onChange={(e) => setEditing({ ...editing, eventType: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Venue</label>
                  <input required value={String(editing.venue || '')} onChange={(e) => setEditing({ ...editing, venue: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Start Date &amp; Time</label>
                  <input type="datetime-local" required value={String(editing.startDate || '').slice(0, 16)} onChange={(e) => setEditing({ ...editing, startDate: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <label className="flex items-center gap-2 pt-6 text-xs font-semibold text-navy">
                  <input type="checkbox" checked={Boolean(editing.isPast)} onChange={(e) => setEditing({ ...editing, isPast: e.target.checked })} className="h-4 w-4 accent-teal" />
                  <span>Mark as Past Event</span>
                </label>
              </>
            )}

            {tab === 'gallery' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-navy">Album Name</label>
                  <input required value={String(editing.albumName || '')} onChange={(e) => setEditing({ ...editing, albumName: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy">Category</label>
                  <input required value={String(editing.category || '')} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
                </div>
              </>
            )}
          </div>

          {tab === 'news' && (
            <div>
              <label className="block text-xs font-semibold text-navy">Summary</label>
              <textarea required rows={2} value={String(editing.summary || '')} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm" />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy">
              {tab === 'gallery' ? 'Caption' : tab === 'news' ? 'Full Article Content' : 'Description'}
            </label>
            <textarea
              required={tab !== 'gallery'}
              rows={3}
              value={String(editing.content ?? editing.description ?? editing.caption ?? '')}
              onChange={(e) => {
                if (tab === 'news') setEditing({ ...editing, content: e.target.value });
                else if (tab === 'gallery') setEditing({ ...editing, caption: e.target.value });
                else setEditing({ ...editing, description: e.target.value });
              }}
              className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm"
            />
          </div>

          <AdminMediaPicker
            label={tab === 'partners' ? 'Partner Logo (PNG / WebP)' : 'Upload Image'}
            allowedTypes="image"
            onUploaded={(asset) => {
              if (tab === 'partners') setEditing({ ...editing, logoId: asset.id });
              else if (tab === 'gallery') setEditing({ ...editing, mediaAssetId: asset.id });
              else setEditing({ ...editing, coverImageId: asset.id });
            }}
          />

          <label className="flex items-center gap-2 text-xs font-semibold text-navy">
            <input type="checkbox" checked={Boolean(editing.isDemo)} onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })} className="h-4 w-4 accent-teal" />
            <span>Flag as Demonstration Record</span>
          </label>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="rounded border border-sage-border px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white hover:bg-navy">
              {saveMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-ink-muted">Loading...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
              <tr>
                <th className="p-4 font-semibold">Title / Name</th>
                <th className="p-4 font-semibold">Category / Type</th>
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
                  <td className="p-4 text-ink-muted">{String(item.category || item.partnerType || item.eventType || item.albumName)}</td>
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
        title="Delete Entry?"
        message="This removes the selected item from the CMS database."
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
