import dotenv from 'dotenv';
import crypto from 'node:crypto';
import { z } from 'zod';

dotenv.config();

const resolvedDbSource = process.env.DATABASE_URL
  ? 'DATABASE_URL'
  : process.env.POSTGRES_PRISMA_URL
    ? 'POSTGRES_PRISMA_URL'
    : process.env.POSTGRES_URL
      ? 'POSTGRES_URL'
      : process.env.POSTGRES_URL_NON_POOLING
        ? 'POSTGRES_URL_NON_POOLING'
        : 'none';

const resolvedDatabaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  '';

if (resolvedDatabaseUrl && !process.env.DATABASE_URL) {
  process.env.DATABASE_URL = resolvedDatabaseUrl;
}

const isVercel = process.env.VERCEL === '1';

const emptyToUndef = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

const boolString = (defaultVal: 'true' | 'false') =>
  z.preprocess((val) => {
    if (typeof val !== 'string' || val.trim() === '') return defaultVal;
    const norm = val.trim().toLowerCase();
    if (norm === '1' || norm === 'true' || norm === 'yes') return 'true';
    if (norm === '0' || norm === 'false' || norm === 'no') return 'false';
    return defaultVal;
  }, z.enum(['true', 'false']));

const envSchema = z.object({
  NODE_ENV: z.preprocess(emptyToUndef, z.enum(['development', 'test', 'production']).default('development')),
  PORT: z.preprocess(emptyToUndef, z.coerce.number().int().positive().default(5001)),
  DATABASE_URL: isVercel ? z.string().optional().default('') : z.string().min(1, 'DATABASE_URL is required'),
  SESSION_SECRET: z.string().optional(),
  SESSION_COOKIE_NAME: z.preprocess(emptyToUndef, z.string().default('crpf_sid')),
  SESSION_MAX_AGE_MS: z.preprocess(emptyToUndef, z.coerce.number().int().positive().default(8 * 60 * 60 * 1000)),
  CORS_ORIGIN: z.preprocess(emptyToUndef, z.string().default('http://localhost:5173')),
  TRUST_PROXY: boolString('false'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.preprocess(emptyToUndef, z.coerce.number().int().positive().default(587)),
  SMTP_SECURE: boolString('false'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.preprocess(emptyToUndef, z.string().default('CRPF Platform <noreply@crpf.cit.edu.in>')),
  ADMIN_NOTIFICATION_EMAIL: z.preprocess(emptyToUndef, z.string().default('director@crpf.cit.edu.in')),
  STORAGE_PROVIDER: z.preprocess(emptyToUndef, z.enum(['local', 'cloudinary', 's3']).default('local')),
  MAX_UPLOAD_SIZE_MB: z.preprocess(emptyToUndef, z.coerce.number().int().positive().default(10)),
  PUBLIC_BASE_URL: z.preprocess(emptyToUndef, z.string().default('http://localhost:5001')),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_REGION: z.preprocess(emptyToUndef, z.string().default('ap-south-1')),
  S3_BUCKET: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);
const schemaWarnings: string[] = [];
if (!parsed.success) {
  const fieldErrors = parsed.error.flatten().fieldErrors;
  console.error('Invalid environment configuration:', fieldErrors);
  if (!isVercel) {
    process.exit(1);
  }
  schemaWarnings.push(...Object.keys(fieldErrors));
}

const raw = parsed.success
  ? parsed.data
  : envSchema.parse({
      NODE_ENV: process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'test' ? process.env.NODE_ENV : 'production',
      DATABASE_URL: process.env.DATABASE_URL || '',
      SESSION_SECRET: process.env.SESSION_SECRET,
      TRUST_PROXY: 'true',
    });

const missingRuntimeEnv: string[] = [...schemaWarnings];
if (!raw.DATABASE_URL) {
  missingRuntimeEnv.push('DATABASE_URL');
}
if (raw.NODE_ENV === 'production' && (!raw.SESSION_SECRET || raw.SESSION_SECRET.length < 32)) {
  if (isVercel) {
    missingRuntimeEnv.push('SESSION_SECRET (min 32 chars)');
  } else {
    throw new Error('SESSION_SECRET must be at least 32 characters in production.');
  }
}

const sessionSecret =
  raw.SESSION_SECRET && raw.SESSION_SECRET.length >= 16
    ? raw.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_BRANCH_URL ||
  process.env.VERCEL_URL;

const vercelOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_URL,
]
  .filter((h): h is string => Boolean(h))
  .map((h) => (h.startsWith('http') ? h : `https://${h}`));

const configuredCorsOrigins = raw.CORS_ORIGIN.split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const env = {
  ...raw,
  DB_SOURCE: resolvedDbSource,
  PUBLIC_BASE_URL:
    process.env.PUBLIC_BASE_URL ||
    (vercelHost ? `https://${vercelHost}` : raw.PUBLIC_BASE_URL),
  SESSION_SECRET: sessionSecret,
  TRUST_PROXY_BOOL: raw.TRUST_PROXY === 'true' || isVercel,
  SMTP_SECURE_BOOL: raw.SMTP_SECURE === 'true',
  CORS_ORIGINS: Array.from(new Set([...configuredCorsOrigins, ...vercelOrigins])),
  MAX_UPLOAD_BYTES: raw.MAX_UPLOAD_SIZE_MB * 1024 * 1024,
  IS_PROD: raw.NODE_ENV === 'production',
  IS_TEST: raw.NODE_ENV === 'test',
  IS_VERCEL: isVercel,
  MISSING_RUNTIME_ENV: missingRuntimeEnv,
};
