import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Shield, Trash2 } from 'lucide-react';
import { apiRequest, ApiError } from '../services/api';
import { RoleName } from '../types';
import { AdminConfirmDialog } from './AdminConfirmDialog';

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: RoleName;
  roleLabel: string;
  isActive: boolean;
  lastLoginAt?: string | null;
}

interface AuditLogRow {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  createdAt: string;
  user?: { fullName: string; email: string } | null;
}

export function AdminUsersPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [roleName, setRoleName] = useState<RoleName>('CONTENT_EDITOR');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiRequest<AdminUserRow[]>('/auth/users'),
  });

  const { data: logs = [] } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => apiRequest<AuditLogRow[]>('/admin/audit-logs?limit=50'),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/auth/users', {
        method: 'POST',
        body: JSON.stringify({ email, fullName, roleName, password }),
      }),
    onSuccess: () => {
      setShowForm(false);
      setEmail('');
      setFullName('');
      setPassword('');
      setErrorMsg(null);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to create administrator.');
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (u: AdminUserRow) =>
      apiRequest(`/auth/users/${u.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !u.isActive }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/auth/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setDeleteTarget(null);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            User Management &amp; Security Audit Logs
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Super Admin only. Role-based permissions are strictly enforced on the Express backend.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-teal"
        >
          <Plus className="h-4 w-4" />
          <span>Provision Administrator</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="rounded-xl border border-teal/30 bg-ivory-card p-6 shadow-editorial space-y-4"
        >
          <h2 className="font-display text-base font-bold text-navy">Create New Staff Account</h2>
          {errorMsg && <div className="rounded bg-red-50 p-3 text-xs text-red-800">{errorMsg}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy">Full Name</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Role</label>
              <select value={roleName} onChange={(e) => setRoleName(e.target.value as RoleName)} className="mt-1 min-h-[40px] w-full rounded border border-sage-border bg-ivory-card px-3 text-sm">
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="CONTENT_EDITOR">Content Editor</option>
                <option value="APPLICATION_MANAGER">Application Manager</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy">Initial Password (12+ chars, strong)</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 min-h-[40px] w-full rounded border border-sage-border px-3 text-sm" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="rounded border px-4 py-2 text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="rounded bg-teal px-5 py-2 text-xs font-bold text-white">
              Create Account
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-sage-border bg-ivory-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-sage-border bg-surface-alt text-ink-muted">
            <tr>
              <th className="p-4 font-semibold">Administrator</th>
              <th className="p-4 font-semibold">Role</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold">Last Sign In</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sage-border/60">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-4">
                  <p className="font-bold text-navy">{u.fullName}</p>
                  <p className="text-ink-muted">{u.email}</p>
                </td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1 rounded bg-surface-blue px-2.5 py-1 font-bold text-navy">
                    <Shield className="h-3 w-3 text-teal" />
                    {u.roleLabel}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => toggleActiveMutation.mutate(u)}
                    className={`rounded px-2.5 py-1 text-[11px] font-bold ${u.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}
                  >
                    {u.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="p-4 text-ink-muted">
                  {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN') : 'Never'}
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(u)}
                    className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                    aria-label={`Delete ${u.email}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Audit Logs */}
      <div className="rounded-xl border border-sage-border bg-ivory-card p-6">
        <h2 className="font-display text-base font-bold text-navy">Security &amp; Administrative Audit Log</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-sage-border text-ink-muted">
              <tr>
                <th className="pb-2 pr-4">Timestamp</th>
                <th className="pb-2 pr-4">Action</th>
                <th className="pb-2 pr-4">Entity</th>
                <th className="pb-2 pr-4">User</th>
                <th className="pb-2">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage-border/60">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-4 text-ink-muted">{new Date(l.createdAt).toLocaleString('en-IN')}</td>
                  <td className="py-2 pr-4 font-semibold text-navy">{l.action}</td>
                  <td className="py-2 pr-4 text-teal">{l.entityType}</td>
                  <td className="py-2 pr-4">{l.user?.email || 'System'}</td>
                  <td className="py-2 font-mono text-[11px] text-ink-muted">{l.ipAddress || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Administrator Account?"
        message={`Permanently remove "${deleteTarget?.email}"?`}
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}
