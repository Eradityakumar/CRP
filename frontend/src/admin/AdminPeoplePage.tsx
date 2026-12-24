import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../services/api';
import { PublishStatus, TeamMember } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminMediaPicker } from './AdminMediaPicker';
import { DemoBadge } from '../components/DemoBadge';

const emptyMember = {
  id: '',
  fullName: '',
  designation: '',
  category: 'RESEARCH_FACULTY' as TeamMember['category'],
  department: '',
  bio: '',
  expertiseText: '',
  interestsText: '',
  email: '',
  phone: '',
  linkedinUrl: '',
  scholarUrl: '',
  orcidUrl: '',
  photoId: '' as string | null,
  photoUrl: '' as string | null,
  displayOrder: 0,
  status: 'DRAFT' as PublishStatus,
  isDemo: false,
};

export function AdminPeoplePage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<typeof emptyMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TeamMember | null>(null);

  const { data: people = [], isLoading } = useQuery({
    queryKey: ['admin-people', search],
    queryFn: () => apiRequest<TeamMember[]>(`/admin/people?limit=100&search=${encodeURIComponent(search)}`),
  });

  const saveMutation = useMutation({
    mutationFn: (m: typeof emptyMember) => {
      const payload = {
        fullName: m.fullName,
        designation: m.designation,
        category: m.category,
        department: m.department,
        bio: m.bio,
        expertiseJson: m.expertiseText.split(',').map((s) => s.trim()).filter(Boolean),
        researchInterestsJson: m.interestsText.split(',').map((s) => s.trim()).filter(Boolean),
        email: m.email || null,
        phone: m.phone || null,
        linkedinUrl: m.linkedinUrl || null,
        scholarUrl: m.scholarUrl || null,
        orcidUrl: m.orcidUrl || null,
        photoId: m.photoId || null,
        displayOrder: Number(m.displayOrder) || 0,
        status: m.status,
        isDemo: m.isDemo,
      };
      return m.id
        ? apiRequest(`/admin/people/${m.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : apiRequest('/admin/people', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ['admin-people'] });
      qc.invalidateQueries({ queryKey: ['public-people'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/admin/people/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-people'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">People &amp; Expertise Directory CMS</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Manage Directors, Department Heads, Faculty Researchers, Industry Advisory Board, and Mentors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...emptyMember, displayOrder: people.length + 1 })}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal"
        >
          <Plus className="h-4 w-4" />
          <span>Add Profile</span>
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search profiles..."
          className="min-h-[40px] w-full rounded-md border border-sage-border bg-ivory-card pl-9 pr-3 text-sm"
        />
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
            <h2 className="font-display text-lg font-bold text-navy">{editing.id ? 'Edit Profile' : 'New Profile'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-xs font-semibold text-ink-muted">Cancel</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy">Full Name</label>
              <input required value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Designation</label>
              <input required value={editing.designation} onChange={(e) => setEditing({ ...editing, designation: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Category</label>
              <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as TeamMember['category'] })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                <option value="DIRECTOR">Director</option>
                <option value="DEPARTMENT_HEAD">Department Head</option>
                <option value="RESEARCH_FACULTY">Research Faculty</option>
                <option value="IAB_MEMBER">Industry Advisory Board</option>
                <option value="INDUSTRY_EXPERT">Industry Expert</option>
                <option value="MENTOR">Mentor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Department / Organisation</label>
              <input required value={editing.department} onChange={(e) => setEditing({ ...editing, department: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Publish Status</label>
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as PublishStatus })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Display Order</label>
              <input type="number" value={editing.displayOrder} onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy">Biography</label>
            <textarea required rows={3} value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-2.5 text-sm" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy">Areas of Expertise (comma separated)</label>
              <input value={editing.expertiseText} onChange={(e) => setEditing({ ...editing, expertiseText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Research Interests (comma separated)</label>
              <input value={editing.interestsText} onChange={(e) => setEditing({ ...editing, interestsText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Approved Email</label>
              <input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">LinkedIn URL</label>
              <input value={editing.linkedinUrl} onChange={(e) => setEditing({ ...editing, linkedinUrl: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Google Scholar URL</label>
              <input value={editing.scholarUrl} onChange={(e) => setEditing({ ...editing, scholarUrl: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-xs" />
            </div>
            <label className="flex items-center gap-2 pt-5 text-xs font-semibold text-navy">
              <input type="checkbox" checked={editing.isDemo} onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })} className="h-4 w-4 accent-teal" />
              <span>Flag as Demonstration / Pending Verification Record</span>
            </label>
          </div>

          <AdminMediaPicker
            label="Profile Photograph"
            currentUrl={editing.photoUrl}
            onUploaded={(asset) => setEditing({ ...editing, photoId: asset.id, photoUrl: asset.url })}
          />

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="rounded border border-sage-border px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white hover:bg-navy">
              {saveMutation.isPending ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-x-auto">
        {isLoading ? (
          <p className="p-6 text-sm text-ink-muted">Loading profiles...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
              <tr>
                <th className="p-4 font-semibold">Name &amp; Designation</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Department</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {people.map((p) => (
                <tr key={p.id}>
                  <td className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-navy">{p.fullName}</span>
                      {p.isDemo && <DemoBadge label="Sample" />}
                    </div>
                    <p className="text-ink-muted">{p.designation}</p>
                  </td>
                  <td className="p-4">{p.category.replace(/_/g, ' ')}</td>
                  <td className="p-4 text-ink-muted">{p.department}</td>
                  <td className="p-4">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-bold ${p.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-800' : 'bg-sage/60 text-ink-muted'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: p.id,
                            fullName: p.fullName,
                            designation: p.designation,
                            category: p.category,
                            department: p.department,
                            bio: p.bio,
                            expertiseText: (p.expertiseJson || []).join(', '),
                            interestsText: (p.researchInterestsJson || []).join(', '),
                            email: p.email || '',
                            phone: p.phone || '',
                            linkedinUrl: p.linkedinUrl || '',
                            scholarUrl: p.scholarUrl || '',
                            orcidUrl: p.orcidUrl || '',
                            photoId: p.photoId || null,
                            photoUrl: p.photo?.url || null,
                            displayOrder: p.displayOrder,
                            status: p.status,
                            isDemo: p.isDemo,
                          })
                        }
                        className="rounded border border-sage-border p-1.5 text-navy hover:bg-ivory-alt"
                        aria-label={`Edit ${p.fullName}`}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${p.fullName}`}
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
        title="Delete Profile?"
        message={`Are you sure you want to delete "${deleteTarget?.fullName}" from the directory?`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
