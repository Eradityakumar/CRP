import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Edit3, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { InnovationVertical, PublishStatus } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminMediaPicker } from './AdminMediaPicker';

const emptyVertical = {
  id: '',
  title: '',
  shortDescription: '',
  fullDescription: '',
  objectivesText: '',
  servicesText: '',
  capabilitiesText: '',
  benefitsText: '',
  tagsText: '',
  iconName: 'Layers',
  accentColor: '#172B46',
  heroImageId: '' as string | null,
  heroImageUrl: '' as string | null,
  displayOrder: 0,
  status: 'DRAFT' as PublishStatus,
  isDemo: false,
};

export function AdminVerticalsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<typeof emptyVertical | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InnovationVertical | null>(null);

  const { data: verticals = [], isLoading } = useQuery({
    queryKey: ['admin-verticals'],
    queryFn: () => apiRequest<InnovationVertical[]>('/admin/verticals'),
  });

  const saveMutation = useMutation({
    mutationFn: (v: typeof emptyVertical) => {
      const payload = {
        title: v.title,
        shortDescription: v.shortDescription,
        fullDescription: v.fullDescription,
        objectivesJson: v.objectivesText.split('\n').map((s) => s.trim()).filter(Boolean),
        servicesJson: v.servicesText.split('\n').map((s) => s.trim()).filter(Boolean),
        capabilitiesJson: v.capabilitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
        stakeholderBenefitsJson: v.benefitsText.split('\n').map((s) => s.trim()).filter(Boolean),
        tagsJson: v.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        iconName: v.iconName,
        accentColor: v.accentColor,
        heroImageId: v.heroImageId || null,
        displayOrder: v.displayOrder,
        status: v.status,
        isDemo: v.isDemo,
      };
      return v.id
        ? apiRequest(`/admin/verticals/${v.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : apiRequest('/admin/verticals', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-verticals'] });
      qc.invalidateQueries({ queryKey: ['public-verticals'] });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) =>
      apiRequest('/admin/verticals/reorder', { method: 'POST', body: JSON.stringify({ orderedIds }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-verticals'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/verticals/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-verticals'] });
    },
  });

  const moveItem = (idx: number, dir: -1 | 1) => {
    const next = [...verticals];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= next.length) return;
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    reorderMutation.mutate(next.map((v) => v.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Innovation Verticals CMS</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Create, edit, publish/unpublish, reorder, and delete CRPF innovation verticals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...emptyVertical, displayOrder: verticals.length + 1 })}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Innovation Vertical</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate(editing);
          }}
          className="rounded-xl border border-teal/30 bg-ivory-card p-6 shadow-editorial space-y-4"
        >
          <div className="flex items-center justify-between border-b border-sage-border/70 pb-3">
            <h2 className="font-display text-lg font-bold text-navy">
              {editing.id ? 'Edit Vertical' : 'New Innovation Vertical'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-xs font-semibold text-ink-muted">
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy">Title</label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Publish Status</label>
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as PublishStatus })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy">Short Summary</label>
            <textarea
              required
              rows={2}
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy">Detailed Overview</label>
            <textarea
              required
              rows={4}
              value={editing.fullDescription}
              onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
              className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy">Objectives (one per line)</label>
              <textarea
                rows={4}
                value={editing.objectivesText}
                onChange={(e) => setEditing({ ...editing, objectivesText: e.target.value })}
                className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Services Offered (one per line)</label>
              <textarea
                rows={4}
                value={editing.servicesText}
                onChange={(e) => setEditing({ ...editing, servicesText: e.target.value })}
                className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Research Capabilities (one per line)</label>
              <textarea
                rows={4}
                value={editing.capabilitiesText}
                onChange={(e) => setEditing({ ...editing, capabilitiesText: e.target.value })}
                className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Stakeholder Benefits (one per line)</label>
              <textarea
                rows={4}
                value={editing.benefitsText}
                onChange={(e) => setEditing({ ...editing, benefitsText: e.target.value })}
                className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy">Tags (comma separated)</label>
              <input
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Icon Name (Lucide)</label>
              <input
                value={editing.iconName}
                onChange={(e) => setEditing({ ...editing, iconName: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Accent Hex Color</label>
              <input
                value={editing.accentColor}
                onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs"
              />
            </div>
          </div>

          <AdminMediaPicker
            label="Vertical Hero Image (Optional)"
            currentUrl={editing.heroImageUrl}
            onUploaded={(asset) => setEditing({ ...editing, heroImageId: asset.id, heroImageUrl: asset.url })}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded border border-sage-border px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white hover:bg-navy">
              {saveMutation.isPending ? 'Saving...' : 'Save Vertical'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-ink-muted">Loading verticals...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
              <tr>
                <th className="p-4 font-semibold">Order</th>
                <th className="p-4 font-semibold">Title</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {verticals.map((v, idx) => (
                <tr key={v.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveItem(idx, -1)} disabled={idx === 0} aria-label="Move up" className="rounded border p-1 disabled:opacity-30">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => moveItem(idx, 1)} disabled={idx === verticals.length - 1} aria-label="Move down" className="rounded border p-1 disabled:opacity-30">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-navy">{v.title}</p>
                    <p className="mt-0.5 text-ink-muted line-clamp-1">{v.shortDescription}</p>
                  </td>
                  <td className="p-4">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${v.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-800' : 'bg-sage/60 text-ink-muted'}`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      {v.status === 'PUBLISHED' && (
                        <Link to={`/verticals/${v.slug}`} target="_blank" className="rounded border border-sage-border p-1.5 text-teal hover:bg-ivory-alt" title="Preview">
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: v.id,
                            title: v.title,
                            shortDescription: v.shortDescription,
                            fullDescription: v.fullDescription,
                            objectivesText: (v.objectivesJson || []).join('\n'),
                            servicesText: (v.servicesJson || []).join('\n'),
                            capabilitiesText: (v.capabilitiesJson || []).join('\n'),
                            benefitsText: (v.stakeholderBenefitsJson || []).join('\n'),
                            tagsText: (v.tagsJson || []).join(', '),
                            iconName: v.iconName,
                            accentColor: v.accentColor,
                            heroImageId: v.heroImageId || null,
                            heroImageUrl: v.heroImage?.url || null,
                            displayOrder: v.displayOrder,
                            status: v.status,
                            isDemo: v.isDemo,
                          })
                        }
                        className="rounded border border-sage-border p-1.5 text-navy hover:bg-ivory-alt"
                        aria-label={`Edit ${v.title}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
                        className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${v.title}`}
                      >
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
        open={Boolean(deleteTarget)}
        title="Delete Innovation Vertical?"
        message={`Remove "${deleteTarget?.title}" permanently? Related projects will retain their data but become unlinked from this vertical.`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
