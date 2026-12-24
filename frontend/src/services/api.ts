function resolveApiBase(): string {
  const configured = import.meta.env.VITE_API_URL || '/api';
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') &&
    (configured.startsWith('http://localhost:') || configured.startsWith('http://127.0.0.1:'))
  ) {
    return '/api';
  }
  return configured;
}

const API_BASE = resolveApiBase();

let csrfTokenCache: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfTokenCache = token;
}

export function getApiBase(): string {
  return API_BASE;
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/api/')) {
    const base = API_BASE.replace(/\/api$/, '');
    return `${base}${url}`;
  }
  return url;
}

export class ApiError extends Error {
  public status: number;
  public code: string;
  public details?: Record<string, string[]>;

  constructor(message: string, status: number, code = 'API_ERROR', details?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function ensureCsrfToken(): Promise<string | null> {
  if (csrfTokenCache) return csrfTokenCache;
  try {
    const res = await fetch(`${API_BASE}/auth/csrf-token`, { credentials: 'include' });
    const json = await res.json();
    if (json?.data?.csrfToken) {
      csrfTokenCache = json.data.csrfToken;
      return csrfTokenCache;
    }
  } catch {
    return null;
  }
  return null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipCsrf?: boolean } = {}
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const headers = new Headers(options.headers || {});

  if (
    isMutation &&
    !options.skipCsrf &&
    (path.startsWith('/admin') ||
      path.startsWith('/auth/logout') ||
      path.startsWith('/auth/change-password') ||
      path.startsWith('/auth/users'))
  ) {
    const token = await ensureCsrfToken();
    if (token) headers.set('X-CSRF-Token', token);
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError('Request failed', response.status);
    }
    return (await response.text()) as unknown as T;
  }

  const json = await response.json();
  if (!response.ok || json.success === false) {
    throw new ApiError(
      json.message || 'Request failed',
      response.status,
      json.code,
      json.details
    );
  }

  if (json?.data?.csrfToken) {
    csrfTokenCache = json.data.csrfToken;
  }

  return json.data as T;
}
