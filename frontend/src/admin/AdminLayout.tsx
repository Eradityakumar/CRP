import { useRef, useState } from 'react';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import {
  Briefcase,
  ClipboardList,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../services/api';

export function AdminLayout() {
  const { user, loading, logout, refreshUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pwdDialogRef = useRef<HTMLDialogElement>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-alt text-sm font-medium text-navy">
        Verifying administrator session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const isSuperAdmin = user.role === 'SUPER_ADMIN';
  const canContent = isSuperAdmin || user.role === 'CONTENT_EDITOR';
  const canApps = isSuperAdmin || user.role === 'APPLICATION_MANAGER';

  const navItems = [
    { to: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard, show: true, end: true },
    { to: '/admin/applications', label: 'Applications & Enquiries', icon: ClipboardList, show: canApps },
    { to: '/admin/settings', label: 'Site, About & Contact CMS', icon: Settings, show: canContent },
    { to: '/admin/verticals', label: 'Innovation Verticals', icon: Layers, show: canContent },
    { to: '/admin/people', label: 'People & Expertise', icon: Users, show: canContent },
    { to: '/admin/research', label: 'Research & Startups', icon: FlaskConical, show: canContent },
    { to: '/admin/training', label: 'Training Programmes', icon: GraduationCap, show: canContent },
    { to: '/admin/ecosystem', label: 'Partners, News & Gallery', icon: Newspaper, show: canContent },
    { to: '/admin/users', label: 'Users, RBAC & Audit Logs', icon: Shield, show: isSuperAdmin },
  ].filter((item) => item.show);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setSavingPwd(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPwdMsg({ type: 'ok', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      await refreshUser();
    } catch (err) {
      setPwdMsg({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Unable to change password.',
      });
    } finally {
      setSavingPwd(false);
    }
  };

  const navContent = (
    <div className="flex h-full flex-col bg-forest-deep text-ivory">
      <div className="flex items-center justify-between border-b border-champagne/20 px-5 py-4">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border border-champagne/40 bg-forest-secondary font-serif text-base font-semibold text-champagne">
            CR
          </div>
          <div>
            <p className="font-serif text-base font-semibold text-ivory">CRPF Admin CMS</p>
            <p className="text-[11px] text-champagne">{user.roleLabel}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded p-1.5 text-ivory/80 hover:bg-forest-secondary lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'border border-champagne/35 bg-forest-secondary text-champagne-light'
                  : 'text-ivory/80 hover:bg-forest/70 hover:text-ivory'
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-champagne/20 p-4 space-y-2">
        <div className="rounded-md border border-champagne/20 bg-forest/60 px-3 py-2 text-xs">
          <p className="font-semibold text-ivory truncate">{user.fullName}</p>
          <p className="text-[11px] text-ivory/65 truncate">{user.email}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => pwdDialogRef.current?.showModal()}
            className="inline-flex items-center justify-center gap-1.5 rounded border border-champagne/25 px-2.5 py-2 text-[11px] font-semibold text-ivory/85 hover:bg-forest-secondary"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Password</span>
          </button>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center justify-center gap-1.5 rounded border border-champagne/25 px-2.5 py-2 text-[11px] font-semibold text-champagne-light hover:bg-forest-secondary"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded border border-champagne/30 bg-forest/80 px-3 py-2 text-[11px] font-semibold text-champagne-light hover:bg-forest-secondary"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>View Public Website</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ivory text-forest">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-forest-deep/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw]">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex items-center justify-between border-b border-sage-border bg-ivory-card px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-md border border-sage-border p-2 text-forest lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
              <Briefcase className="h-4 w-4 text-champagne-dark" aria-hidden="true" />
              <span>Cambrian Research Park Foundation — Institutional Portal</span>
            </div>
          </div>

          {user.mustChangePassword && (
            <button
              type="button"
              onClick={() => pwdDialogRef.current?.showModal()}
              className="rounded bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
            >
              Action Recommended: Change Initial Password
            </button>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Password Change Dialog */}
      <dialog
        ref={pwdDialogRef}
        aria-labelledby="pwd-dialog-title"
        className="crpf-dialog w-full max-w-md rounded-xl border border-sage-border bg-ivory-card p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="pwd-dialog-title" className="font-serif text-xl font-semibold text-forest">
            Change Account Password
          </h2>
          <button
            type="button"
            onClick={() => pwdDialogRef.current?.close()}
            aria-label="Close"
            className="rounded p-1 text-ink-muted hover:bg-sage/60"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
          {pwdMsg && (
            <div
              className={`rounded p-3 text-xs ${
                pwdMsg.type === 'ok' ? 'bg-sage/75 text-emerald-deep' : 'bg-red-50 text-red-800'
              }`}
            >
              {pwdMsg.text}
            </div>
          )}
          <div>
            <label htmlFor="pwd-current" className="block text-xs font-semibold text-forest">
              Current Password
            </label>
            <input
              id="pwd-current"
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
            />
          </div>
          <div>
            <label htmlFor="pwd-new" className="block text-xs font-semibold text-forest">
              New Password (min 12 chars, upper, lower, digit, symbol)
            </label>
            <input
              id="pwd-new"
              type="password"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => pwdDialogRef.current?.close()}
              className="rounded-md border border-sage-border px-4 py-2 text-xs font-semibold text-forest"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingPwd}
              className="rounded-md bg-forest px-4 py-2 text-xs font-bold text-ivory hover:bg-forest-secondary"
            >
              {savingPwd ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
