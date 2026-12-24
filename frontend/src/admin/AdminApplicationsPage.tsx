import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileDown, Mail, Search, X } from 'lucide-react';
import { apiRequest, getApiBase, resolveMediaUrl } from '../services/api';

type QueueTab = 'training' | 'incubation' | 'collaborations' | 'contacts';

interface BaseRecord {
  id: string;
  referenceNumber: string;
  status: string;
  internalNotes?: string | null;
  createdAt: string;
  [key: string]: unknown;
}

export function AdminApplicationsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<QueueTab>('training');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<BaseRecord | null>(null);
  const [reviewStatus, setReviewStatus] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ['admin-applications', tab, statusFilter, search],
    queryFn: () =>
      apiRequest<BaseRecord[]>(
        `/admin/applications/${tab}?status=${encodeURIComponent(statusFilter)}&search=${encodeURIComponent(search)}`
      ),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes: string }) =>
      apiRequest(`/admin/applications/${tab}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, internalNotes: notes }),
      }),
    onSuccess: () => {
      setFeedback('Status and internal notes saved.');
      qc.invalidateQueries({ queryKey: ['admin-applications', tab] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  const emailMutation = useMutation({
    mutationFn: ({ id, subject, message }: { id: string; subject: string; message: string }) =>
      apiRequest(`/admin/applications/${tab}/${id}/respond`, {
        method: 'POST',
        body: JSON.stringify({ subject, message }),
      }),
    onSuccess: () => {
      setFeedback('Email response dispatched successfully.');
      setEmailSubject('');
      setEmailMessage('');
    },
  });

  const statusOptions =
    tab === 'training' || tab === 'incubation'
      ? ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'ACCEPTED', 'REJECTED']
      : ['NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED'];

  const openReviewer = (row: BaseRecord) => {
    setSelected(row);
    setReviewStatus(row.status);
    setInternalNotes(row.internalNotes || '');
    setFeedback(null);
  };

  const exportUrl = `${getApiBase()}/admin/applications/${tab}/export?status=${encodeURIComponent(statusFilter)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            Applications &amp; Enquiries Management
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Review training registrations, incubation pitch decks, partnership enquiries, and contact submissions. Internal notes and applicant PII never appear publicly.
          </p>
        </div>

        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 rounded-md border border-navy bg-ivory-card px-4 py-2 text-xs font-bold text-navy hover:bg-surface-blue"
        >
          <Download className="h-4 w-4 text-teal" aria-hidden="true" />
          <span>Export CSV</span>
        </a>
      </div>

      {/* Queue Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-sage-border pb-3">
        {[
          { id: 'training', label: 'Training Applications' },
          { id: 'incubation', label: 'Startup Incubation' },
          { id: 'collaborations', label: 'Collaboration Enquiries' },
          { id: 'contacts', label: 'General Contacts' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id as QueueTab);
              setStatusFilter('ALL');
              setSelected(null);
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-bold ${
              tab === item.id ? 'bg-navy text-white' : 'bg-ivory-card text-navy border border-sage-border'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, startup, or reference..."
            className="min-h-[40px] w-full rounded-md border border-sage-border bg-ivory-card pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="min-h-[40px] rounded-md border border-sage-border bg-ivory-card px-3 text-xs font-semibold text-navy"
        >
          <option value="ALL">All Statuses</option>
          {statusOptions.map((st) => (
            <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className={`${selected ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-sage-border bg-ivory-card overflow-x-auto`}>
          {isLoading ? (
            <p className="p-6 text-sm text-ink-muted">Loading records...</p>
          ) : rows.length === 0 ? (
            <p className="p-8 text-center text-sm text-ink-muted">No matching records found in this queue.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
                <tr>
                  <th className="p-3.5 font-semibold">Reference</th>
                  <th className="p-3.5 font-semibold">Applicant / Organisation</th>
                  <th className="p-3.5 font-semibold">Details</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-border/60">
                {rows.map((row) => {
                  const primaryName = String(
                    row.applicantName || row.startupName || row.organizationName || row.name || ''
                  );
                  const secondary = String(
                    row.email || row.businessEmail || row.founderName || ''
                  );
                  const detailSummary = String(
                    (row.programme as { title?: string } | undefined)?.title ||
                      row.domain ||
                      row.areaOfCollaboration ||
                      row.subject ||
                      ''
                  );
                  return (
                    <tr key={row.id} className={selected?.id === row.id ? 'bg-surface-blue' : ''}>
                      <td className="p-3.5 font-mono text-[11px] font-bold text-navy">{row.referenceNumber}</td>
                      <td className="p-3.5">
                        <p className="font-bold text-navy">{primaryName}</p>
                        <p className="text-ink-muted">{secondary}</p>
                      </td>
                      <td className="p-3.5 text-ink-muted">{detailSummary}</td>
                      <td className="p-3.5">
                        <span className="rounded bg-surface-blue px-2 py-0.5 text-[11px] font-bold text-navy">
                          {row.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openReviewer(row)}
                          className="rounded bg-navy px-3 py-1.5 text-[11px] font-bold text-white hover:bg-teal"
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Review Drawer */}
        {selected && (
          <div className="lg:col-span-5 rounded-xl border border-sage-border bg-ivory-card p-6 shadow-editorial space-y-5">
            <div className="flex items-start justify-between border-b border-sage-border/70 pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-teal">{selected.referenceNumber}</p>
                <h2 className="mt-1 font-display text-lg font-bold text-navy">
                  {String(selected.startupName || selected.organizationName || selected.applicantName || selected.name)}
                </h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close detail panel" className="rounded p-1 hover:bg-sage/60">
                <X className="h-4 w-4" />
              </button>
            </div>

            {feedback && (
              <div role="status" className="rounded bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                {feedback}
              </div>
            )}

            <div className="space-y-2 rounded-lg bg-surface-alt p-4 text-xs">
              {Object.entries(selected)
                .filter(
                  ([k, v]) =>
                    v !== null &&
                    v !== '' &&
                    !['id', 'referenceNumber', 'status', 'internalNotes', 'reviewedById', 'reviewedBy', 'pitchDeckAssetId', 'supportingDocId', 'programmeId', 'updatedAt'].includes(k)
                )
                .map(([key, val]) => {
                  if (key === 'pitchDeckAsset' || key === 'supportingDoc') {
                    const asset = val as { url: string; originalName: string };
                    return (
                      <div key={key} className="pt-2">
                        <a
                          href={resolveMediaUrl(asset.url) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded bg-navy px-3 py-1.5 font-bold text-white hover:bg-teal"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          <span>Download Private Attachment ({asset.originalName})</span>
                        </a>
                      </div>
                    );
                  }
                  if (key === 'programme') {
                    return (
                      <p key={key}>
                        <strong className="text-navy">Programme:</strong> {(val as { title: string }).title}
                      </p>
                    );
                  }
                  return (
                    <p key={key}>
                      <strong className="capitalize text-navy">{key.replace(/([A-Z])/g, ' $1')}:</strong>{' '}
                      <span className="text-ink-muted">
                        {Array.isArray(val) ? val.join(', ') : String(val)}
                      </span>
                    </p>
                  );
                })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate({ id: selected.id, status: reviewStatus, notes: internalNotes });
              }}
              className="space-y-3 border-t border-sage-border/70 pt-4"
            >
              <div>
                <label className="block text-xs font-semibold text-navy">Application Status</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-xs font-semibold"
                >
                  {statusOptions.map((st) => (
                    <option key={st} value={st}>{st.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy">Internal Notes (Private — Admin Only)</label>
                <textarea
                  rows={3}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="mt-1 w-full rounded border border-sage-border p-2.5 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="w-full rounded-md bg-teal px-4 py-2 text-xs font-bold text-white hover:bg-navy"
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Review Decision'}
              </button>
            </form>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                emailMutation.mutate({ id: selected.id, subject: emailSubject, message: emailMessage });
              }}
              className="space-y-3 border-t border-sage-border/70 pt-4"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold text-navy">
                <Mail className="h-4 w-4 text-teal" />
                <span>Send Configurable Email Response</span>
              </div>
              <input
                required
                placeholder="Email Subject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="min-h-[38px] w-full rounded border border-sage-border px-3 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="Write official response to applicant..."
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                className="w-full rounded border border-sage-border p-2.5 text-xs"
              />
              <button
                type="submit"
                disabled={emailMutation.isPending}
                className="w-full rounded-md border border-navy px-4 py-2 text-xs font-bold text-navy hover:bg-surface-blue"
              >
                {emailMutation.isPending ? 'Sending...' : 'Send Email Response'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
