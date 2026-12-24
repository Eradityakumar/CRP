import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../services/api';
import { SeoHead } from '../components/SeoHead';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function AdminLoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (!loading && user) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null);
    try {
      await login(values.email, values.password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <>
      <SeoHead
        title="Administrator Sign In | CRPF Portal"
        description="Restricted administrative access for Cambrian Research Park Foundation."
      />
      <div className="flex min-h-screen items-center justify-center bg-forest-deep px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-champagne/30 bg-ivory-card p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-forest text-champagne">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-forest">CRPF Admin Portal</h1>
              <p className="text-xs text-ink-muted">Authorised Personnel Only</p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Sign in with your institutional administrator credentials. Public registration is disabled.
          </p>

          {errorMsg && (
            <div role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-forest">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                aria-invalid={Boolean(errors.email)}
                {...register('email')}
                className="mt-1.5 min-h-[44px] w-full rounded-md border border-sage-border bg-ivory px-3 text-sm text-forest"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-forest">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(errors.password)}
                  {...register('password')}
                  className="min-h-[44px] w-full rounded-md border border-sage-border bg-ivory pl-3 pr-11 text-sm text-forest"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1.5 inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded text-ink-muted hover:text-forest"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-forest px-4 py-3 text-sm font-bold text-ivory hover:bg-forest-secondary disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Signing In...' : 'Sign In to Admin Portal'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-sage-border/70 pt-4 text-center">
            <Link to="/" className="text-xs font-semibold text-champagne-dark hover:underline">
              ← Return to Public CRPF Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
