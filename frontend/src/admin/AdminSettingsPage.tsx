import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { apiRequest, ApiError } from '../services/api';
import { WebsiteSettings } from '../types';

export function AdminSettingsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<WebsiteSettings | null>(null);
  const [statsJsonText, setStatsJsonText] = useState('');
  const [roadmapJsonText, setRoadmapJsonText] = useState('');
  const [governanceJsonText, setGovernanceJsonText] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => apiRequest<WebsiteSettings>('/admin/settings'),
  });

  useEffect(() => {
    if (data) {
      setForm(data);
      setStatsJsonText(JSON.stringify(data.impactStatsJson || [], null, 2));
      setRoadmapJsonText(JSON.stringify(data.aboutRoadmapJson || [], null, 2));
      setGovernanceJsonText(JSON.stringify(data.aboutGovernanceJson || [], null, 2));
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload: Partial<WebsiteSettings>) =>
      apiRequest<WebsiteSettings>('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: (updated) => {
      setForm(updated);
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['public-settings'] });
      qc.invalidateQueries({ queryKey: ['public-home-bundle'] });
      setStatusMsg({ type: 'ok', text: 'Website settings saved and published.' });
    },
    onError: (err) => {
      setStatusMsg({ type: 'err', text: err instanceof ApiError ? err.message : 'Save failed.' });
    },
  });

  if (isLoading || !form) {
    return <div className="text-sm text-ink-muted">Loading website settings...</div>;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      const impactStatsJson = JSON.parse(statsJsonText);
      const aboutRoadmapJson = JSON.parse(roadmapJsonText);
      const aboutGovernanceJson = JSON.parse(governanceJsonText);
      mutation.mutate({
        ...form,
        impactStatsJson,
        aboutRoadmapJson,
        aboutGovernanceJson,
      });
    } catch {
      setStatusMsg({ type: 'err', text: 'Invalid JSON syntax in Impact Stats, Roadmap, or Governance blocks.' });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            Website, About, Contact &amp; SEO Settings
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Manage homepage hero text, impact statistics, About Us roadmap/governance, contact details, footer, and SEO metadata.
          </p>
        </div>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-teal disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{mutation.isPending ? 'Saving...' : 'Save All Changes'}</span>
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`rounded-md p-3 text-xs font-semibold ${
            statusMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Hero & Brand */}
      <section className="rounded-xl border border-sage-border bg-ivory-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-navy">Homepage Hero &amp; Branding</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-name" className="block text-xs font-semibold text-navy">Site Name</label>
            <input id="s-name" value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-tag" className="block text-xs font-semibold text-navy">Tagline</label>
            <input id="s-tag" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-hero" className="block text-xs font-semibold text-navy">Hero Headline</label>
            <input id="s-hero" value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-badge" className="block text-xs font-semibold text-navy">Affiliation Badge</label>
            <input id="s-badge" value={form.heroAffiliationBadge} onChange={(e) => setForm({ ...form, heroAffiliationBadge: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
        </div>
        <div>
          <label htmlFor="s-sub" className="block text-xs font-semibold text-navy">Hero Subheadline</label>
          <textarea id="s-sub" rows={2} value={form.heroSubheadline} onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-3 text-sm" />
        </div>
        <div>
          <label htmlFor="s-ver" className="block text-xs font-semibold text-navy">Verification Notice</label>
          <input id="s-ver" value={form.heroVerificationNote || ''} onChange={(e) => setForm({ ...form, heroVerificationNote: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
        </div>
      </section>

      {/* About Content */}
      <section className="rounded-xl border border-sage-border bg-ivory-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-navy">About Us, Vision, Mission &amp; CIT Association</h2>
        <div>
          <label htmlFor="s-intro" className="block text-xs font-semibold text-navy">Institutional Introduction</label>
          <textarea id="s-intro" rows={3} value={form.aboutIntro} onChange={(e) => setForm({ ...form, aboutIntro: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-3 text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-vision" className="block text-xs font-semibold text-navy">Vision</label>
            <textarea id="s-vision" rows={3} value={form.aboutVision} onChange={(e) => setForm({ ...form, aboutVision: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-mission" className="block text-xs font-semibold text-navy">Mission</label>
            <textarea id="s-mission" rows={3} value={form.aboutMission} onChange={(e) => setForm({ ...form, aboutMission: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-3 text-sm" />
          </div>
        </div>
        <div>
          <label htmlFor="s-cit" className="block text-xs font-semibold text-navy">Cambridge Institute of Technology Association</label>
          <textarea id="s-cit" rows={2} value={form.aboutCitAssociation} onChange={(e) => setForm({ ...form, aboutCitAssociation: e.target.value })} className="mt-1 w-full rounded border border-sage-border p-3 text-sm" />
        </div>
      </section>

      {/* Structured JSON Sections */}
      <section className="rounded-xl border border-sage-border bg-ivory-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-navy">Impact Statistics, Roadmap &amp; Governance (JSON)</h2>
        <div>
          <label htmlFor="s-stats" className="block text-xs font-semibold text-navy">Impact Statistics JSON</label>
          <textarea id="s-stats" rows={6} value={statsJsonText} onChange={(e) => setStatsJsonText(e.target.value)} className="mt-1 w-full rounded border border-sage-border p-3 font-mono text-xs" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <label htmlFor="s-road" className="block text-xs font-semibold text-navy">Institutional Roadmap JSON</label>
            <textarea id="s-road" rows={8} value={roadmapJsonText} onChange={(e) => setRoadmapJsonText(e.target.value)} className="mt-1 w-full rounded border border-sage-border p-3 font-mono text-xs" />
          </div>
          <div>
            <label htmlFor="s-gov" className="block text-xs font-semibold text-navy">Governance Tiers JSON</label>
            <textarea id="s-gov" rows={8} value={governanceJsonText} onChange={(e) => setGovernanceJsonText(e.target.value)} className="mt-1 w-full rounded border border-sage-border p-3 font-mono text-xs" />
          </div>
        </div>
      </section>

      {/* Contact, Footer & SEO */}
      <section className="rounded-xl border border-sage-border bg-ivory-card p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-navy">Contact Details, Footer &amp; SEO Metadata</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-addr" className="block text-xs font-semibold text-navy">Campus Address</label>
            <input id="s-addr" value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-hours" className="block text-xs font-semibold text-navy">Business Hours</label>
            <input id="s-hours" value={form.businessHours || ''} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-dir" className="block text-xs font-semibold text-navy">Directorate Email</label>
            <input id="s-dir" type="email" value={form.directorEmail} onChange={(e) => setForm({ ...form, directorEmail: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-ind" className="block text-xs font-semibold text-navy">Industry Email</label>
            <input id="s-ind" type="email" value={form.industryEmail} onChange={(e) => setForm({ ...form, industryEmail: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-inc" className="block text-xs font-semibold text-navy">Incubation Email</label>
            <input id="s-inc" type="email" value={form.incubateEmail} onChange={(e) => setForm({ ...form, incubateEmail: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-phone" className="block text-xs font-semibold text-navy">Official Phone</label>
            <input id="s-phone" value={form.contactPhone || ''} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
        </div>
        <div>
          <label htmlFor="s-map" className="block text-xs font-semibold text-navy">Google Maps Embed URL</label>
          <input id="s-map" value={form.googleMapsEmbedUrl || ''} onChange={(e) => setForm({ ...form, googleMapsEmbedUrl: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
        </div>
        <div>
          <label htmlFor="s-footer" className="block text-xs font-semibold text-navy">Footer Legal Text</label>
          <input id="s-footer" value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-seo-t" className="block text-xs font-semibold text-navy">Default SEO Title</label>
            <input id="s-seo-t" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="s-seo-d" className="block text-xs font-semibold text-navy">Default SEO Meta Description</label>
            <input id="s-seo-d" value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
          </div>
        </div>
      </section>
    </form>
  );
}
