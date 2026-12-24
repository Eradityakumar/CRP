import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { PublishStatus, TrainingProgramme } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminMediaPicker } from './AdminMediaPicker';
import { DemoBadge } from '../components/DemoBadge';

export function AdminTrainingPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: programmes = [], isLoading } = useQuery({
    queryKey: ['admin-programmes'],
    queryFn: () => apiRequest<(TrainingProgramme & { _count?: { registrations: number } })[]>('/admin/programmes'),
  });

  const saveMutation = useMutation({
    mutationFn: (p: Record<string, unknown>) => {
      const id = p.id as string | undefined;
      const payload = {
        title: p.title,
        category: p.category,
        overview: p.overview,
        duration: p.duration,
        eligibility: p.eligibility,
        trainerName: p.trainerName,
        scheduleText: p.scheduleText || null,
        deliveryMode: p.deliveryMode || 'Hybrid / On-Campus',
        feesText: p.feesText || null,
        feesApproved: Boolean(p.feesApproved),
        enrollmentApproved: Boolean(p.enrollmentApproved),
        scheduleApproved: Boolean(p.scheduleApproved),
        registrationDeadline: p.registrationDeadline ? new Date(String(p.registrationDeadline)).toISOString() : null,
        learningOutcomesJson: String(p.outcomesText || '').split('\n').map((s) => s.trim()).filter(Boolean),
        curriculumJson: p.curriculumJson || [],
        brochureId: p.brochureId || null,
        displayOrder: Number(p.displayOrder) || 0,
        status: p.status as PublishStatus,
        isDemo: Boolean(p.isDemo),
      };
      return id
        ? apiRequest(`/admin/programmes/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : apiRequest('/admin/programmes', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-programmes'] });
      qc.invalidateQueries({ queryKey: ['public-training-programmes'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/programmes/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteId(null);
      qc.invalidateQueries({ queryKey: ['admin-programmes'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Training Programmes CMS</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Programmes only accept public registrations when Published AND both Schedule Approved and Enrollment Approved are enabled.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              category: '',
              overview: '',
              duration: '',
              eligibility: '',
              trainerName: '',
              scheduleText: '',
              deliveryMode: 'Hybrid / On-Campus',
              feesText: '',
              feesApproved: false,
              enrollmentApproved: false,
              scheduleApproved: false,
              registrationDeadline: '',
              outcomesText: '',
              curriculumJson: [{ module: 'Module 1: Core Foundations', topics: ['Fundamentals', 'Applied Lab'] }],
              displayOrder: programmes.length + 1,
              status: 'DRAFT',
              isDemo: false,
            })
          }
          className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal"
        >
          <Plus className="h-4 w-4" />
          <span>Add Programme</span>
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
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy">Programme Title</label>
              <input required value={String(editing.title || '')} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Category</label>
              <input required value={String(editing.category || '')} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Publish Status</label>
              <select value={String(editing.status || 'DRAFT')} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Duration</label>
              <input required value={String(editing.duration || '')} onChange={(e) => setEditing({ ...editing, duration: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Trainer Name</label>
              <input required value={String(editing.trainerName || '')} onChange={(e) => setEditing({ ...editing, trainerName: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Schedule Text</label>
              <input value={String(editing.scheduleText || '')} onChange={(e) => setEditing({ ...editing, scheduleText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Delivery Mode</label>
              <input value={String(editing.deliveryMode || '')} onChange={(e) => setEditing({ ...editing, deliveryMode: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Fees (displayed only if approved)</label>
              <input value={String(editing.feesText || '')} onChange={(e) => setEditing({ ...editing, feesText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Registration Deadline</label>
              <input
                type="date"
                value={editing.registrationDeadline ? String(editing.registrationDeadline).slice(0, 10) : ''}
                onChange={(e) => setEditing({ ...editing, registrationDeadline: e.target.value })}
                className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy">Overview</label>
            <textarea required rows={3} value={String(editing.overview || '')} onChange={(e) => setEditing({ ...editing, overview: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy">Eligibility</label>
              <textarea required rows={2} value={String(editing.eligibility || '')} onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Learning Outcomes (one per line)</label>
              <textarea rows={2} value={String(editing.outcomesText || '')} onChange={(e) => setEditing({ ...editing, outcomesText: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs" />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-lg bg-surface-blue p-4 text-xs font-semibold text-navy">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(editing.scheduleApproved)} onChange={(e) => setEditing({ ...editing, scheduleApproved: e.target.checked })} className="h-4 w-4 accent-teal" />
              <span>Schedule Approved</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(editing.enrollmentApproved)} onChange={(e) => setEditing({ ...editing, enrollmentApproved: e.target.checked })} className="h-4 w-4 accent-teal" />
              <span>Enrollment Open / Approved</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(editing.feesApproved)} onChange={(e) => setEditing({ ...editing, feesApproved: e.target.checked })} className="h-4 w-4 accent-teal" />
              <span>Fees Approved for Public Display</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={Boolean(editing.isDemo)} onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })} className="h-4 w-4 accent-teal" />
              <span>Sample / Demo Cohort</span>
            </label>
          </div>

          <AdminMediaPicker
            label="Programme Brochure (PDF)"
            allowedTypes="document"
            onUploaded={(asset) => setEditing({ ...editing, brochureId: asset.id })}
          />

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="rounded border border-sage-border px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white hover:bg-navy">
              {saveMutation.isPending ? 'Saving...' : 'Save Programme'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-ink-muted">Loading programmes...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
              <tr>
                <th className="p-4 font-semibold">Programme</th>
                <th className="p-4 font-semibold">Duration</th>
                <th className="p-4 font-semibold">Approval State</th>
                <th className="p-4 font-semibold">Registrations</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {programmes.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy">{p.title}</span>
                      {p.isDemo && <DemoBadge label="Sample" />}
                    </div>
                    <p className="text-ink-muted">{p.category}</p>
                  </td>
                  <td className="p-4">{p.duration}</td>
                  <td className="p-4">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${p.enrollmentApproved && p.scheduleApproved ? 'bg-emerald-50 text-emerald-800' : 'bg-sage/60 text-ink-muted'}`}>
                      {p.status} · {p.enrollmentApproved && p.scheduleApproved ? 'Open' : 'Pending Approval'}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-navy">{p._count?.registrations || 0}</td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            ...p,
                            outcomesText: (p.learningOutcomesJson || []).join('\n'),
                          })
                        }
                        className="rounded border p-1.5 text-navy hover:bg-ivory-alt"
                        aria-label={`Edit ${p.title}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(p.id)}
                        className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${p.title}`}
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
        open={Boolean(deleteId)}
        title="Delete Training Programme?"
        message="This removes the programme permanently (blocked if registrations exist)."
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
    </div>
  );
}
