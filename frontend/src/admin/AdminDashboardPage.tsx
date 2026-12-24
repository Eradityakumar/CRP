import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Calendar,
  ClipboardCheck,
  FlaskConical,
  GraduationCap,
  Handshake,
  Inbox,
  MailCheck,
  Rocket,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AdminConfirmDialog } from './AdminConfirmDialog';

interface DashboardData {
  summary: {
    totalEnquiries: number;
    trainingRegistrations: number;
    incubationApplications: number;
    partnershipRequests: number;
    contactEnquiries: number;
    publishedResearchProjects: number;
    upcomingEvents: number;
    pendingApplications: number;
  };
  monthlyActivity: {
    month: string;
    training: number;
    incubation: number;
    partnership: number;
    contact: number;
  }[];
  pipelineBreakdown: { category: string; total: number; pending: number }[];
  recentActivity: {
    id: string;
    action: string;
    entityType: string;
    createdAt: string;
    user?: { fullName: string; email: string } | null;
  }[];
  emailStatus: { configured: boolean; from: string; adminRecipient: string };
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [purgeResult, setPurgeResult] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiRequest<DashboardData>('/admin/dashboard'),
  });

  const purgeMutation = useMutation({
    mutationFn: () => apiRequest<{ removedTotal: number }>('/admin/demo/purge', { method: 'POST' }),
    onSuccess: (res) => {
      setConfirmPurge(false);
      setPurgeResult(`Removed ${res.removedTotal} unverified demonstration records.`);
      qc.invalidateQueries();
    },
  });

  if (isLoading || !data) {
    return <div className="text-sm text-ink-muted">Loading dashboard telemetry...</div>;
  }

  const cards = [
    { label: 'Pending Reviews', value: data.summary.pendingApplications, icon: Inbox, accent: 'text-gold-dark bg-gold/15' },
    { label: 'Training Registrations', value: data.summary.trainingRegistrations, icon: GraduationCap, accent: 'text-teal bg-teal/10' },
    { label: 'Incubation Applications', value: data.summary.incubationApplications, icon: Rocket, accent: 'text-navy bg-navy/10' },
    { label: 'Partnership Requests', value: data.summary.partnershipRequests, icon: Handshake, accent: 'text-teal bg-teal/10' },
    { label: 'Total Enquiries', value: data.summary.totalEnquiries, icon: ClipboardCheck, accent: 'text-navy bg-surface-blue' },
    { label: 'Published Research Items', value: data.summary.publishedResearchProjects, icon: FlaskConical, accent: 'text-teal bg-teal/10' },
    { label: 'Upcoming Events', value: data.summary.upcomingEvents, icon: Calendar, accent: 'text-gold-dark bg-gold/15' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-forest">Dashboard Overview</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Live database telemetry across applications, public enquiries, research portfolio, and audit activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-md border border-sage-border bg-ivory-card px-3 py-2 text-xs text-forest">
            <MailCheck className={`h-4 w-4 ${data.emailStatus.configured ? 'text-teal' : 'text-amber-600'}`} />
            <span>
              SMTP: {data.emailStatus.configured ? 'Live' : 'Dev Log Mode (Configure SMTP_* in .env)'}
            </span>
          </div>

          {user?.role === 'SUPER_ADMIN' && (
            <button
              type="button"
              onClick={() => setConfirmPurge(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Purge Demo Records</span>
            </button>
          )}
        </div>
      </div>

      {purgeResult && (
        <div className="rounded-md border border-teal/30 bg-teal/5 p-3 text-xs font-semibold text-teal">
          {purgeResult}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-sage-border bg-ivory-card p-5 shadow-luxury">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-ink-muted">{card.label}</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.accent}`}>
                <card.icon className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 font-serif text-3xl font-semibold text-forest">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-sage-border bg-ivory-card p-6 shadow-luxury">
          <h2 className="font-serif text-xl font-semibold text-forest">6-Month Intake Trend</h2>
          <p className="mt-1 text-xs text-ink-muted">Submissions persisted in PostgreSQL by month</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crpf-border-colour)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--crpf-body-text)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--crpf-body-text)' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="training" name="Training" fill="var(--crpf-royal-slate-blue)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="incubation" name="Incubation" fill="var(--crpf-midnight-sapphire)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="partnership" name="Partnerships" fill="var(--crpf-champagne-gold)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="contact" name="Contact" fill="var(--crpf-secondary-sapphire)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-sage-border bg-ivory-card p-6 shadow-luxury">
          <h2 className="font-serif text-xl font-semibold text-forest">Application Pipeline (Total vs Pending)</h2>
          <p className="mt-1 text-xs text-ink-muted">Current review backlog across intake queues</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.pipelineBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--crpf-border-colour)" />
                <XAxis dataKey="category" tick={{ fontSize: 12, fill: 'var(--crpf-body-text)' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--crpf-body-text)' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total" name="Total Received" fill="var(--crpf-midnight-sapphire)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending Action" fill="var(--crpf-champagne-gold)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Administrative Activity */}
      <div className="rounded-xl border border-sage-border bg-ivory-card p-6 shadow-luxury">
        <h2 className="font-serif text-xl font-semibold text-forest">Recent Administrative Activity</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="visually-hidden">Recent administrator audit log events</caption>
            <thead className="border-b border-sage-border text-ink-muted">
              <tr>
                <th scope="col" className="pb-2.5 pr-4 font-semibold">Timestamp</th>
                <th scope="col" className="pb-2.5 pr-4 font-semibold">Action</th>
                <th scope="col" className="pb-2.5 pr-4 font-semibold">Entity</th>
                <th scope="col" className="pb-2.5 font-semibold">Administrator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {data.recentActivity.map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-4 text-ink-muted">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-navy">{log.action}</td>
                  <td className="py-2.5 pr-4 text-teal">{log.entityType}</td>
                  <td className="py-2.5 text-ink-muted">{log.user?.email || 'System'}</td>
                </tr>
              ))}
              {data.recentActivity.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-ink-muted">
                    No administrative actions recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminConfirmDialog
        open={confirmPurge}
        title="Purge All Unverified Demonstration Records?"
        message="This will permanently delete all content records flagged as demonstration/sample placeholders (isDemo = true) while preserving verified settings, verticals, and submitted applications."
        confirmLabel="Purge Demo Records"
        loading={purgeMutation.isPending}
        onCancel={() => setConfirmPurge(false)}
        onConfirm={() => purgeMutation.mutate()}
      />
    </div>
  );
}
