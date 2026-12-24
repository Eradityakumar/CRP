import dotenv from 'dotenv';
import crypto from 'node:crypto';
import { z } from 'zod';

dotenv.config();

const isVercel = process.env.VERCEL === '1';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  DATABASE_URL: isVercel ? z.string().optional().default('') : z.string().min(1, 'DATABASE_URL is required'),
  SESSION_SECRET: z.string().optional(),
  SESSION_COOKIE_NAME: z.string().default('crpf_sid'),
  SESSION_MAX_AGE_MS: z.coerce.number().int().positive().default(8 * 60 * 60 * 1000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('CRPF Platform <noreply@crpf.cit.edu.in>'),
  ADMIN_NOTIFICATION_EMAIL: z.string().default('director@crpf.cit.edu.in'),
  STORAGE_PROVIDER: z.enum(['local', 'cloudinary', 's3']).default('local'),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(10),
  PUBLIC_BASE_URL: z.string().default('http://localhost:5001'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_REGION: z.string().optional().default('ap-south-1'),
  S3_BUCKET: z.string().optional().default(''),
  S3_ACCESS_KEY_ID: z.string().optional().default(''),
  S3_SECRET_ACCESS_KEY: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

const missingRuntimeEnv: string[] = [];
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
