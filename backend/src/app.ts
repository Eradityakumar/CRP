import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import mediaRoutes from './routes/media.routes.js';

declare global {
  var __pgPool: pg.Pool | undefined;
}

export function createApp() {
  const app = express();

  if (env.TRUST_PROXY_BOOL) {
    app.set('trust proxy', 1);
  }

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: env.IS_PROD
        ? {
            directives: {
              defaultSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com', 'https://maps.gstatic.com'],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              frameSrc: ["'self'", 'https://www.google.com'],
            },
          }
        : false,
    })
  );

  // Strict CORS
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.CORS_ORIGINS.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Health & DB readiness check (mounted before rate-limiting and PostgreSQL session store)
  app.get('/api/health', async (_req, res) => {
    if (!env.DATABASE_URL) {
      res.status(503).json({
        success: false,
        service: 'crpf-api',
        environment: env.NODE_ENV,
        code: 'DATABASE_NOT_CONFIGURED',
        missingEnv: env.MISSING_RUNTIME_ENV,
        message: 'DATABASE_URL is missing in deployment environment variables.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        success: true,
        service: 'crpf-api',
        environment: env.NODE_ENV,
        database: 'connected',
        missingEnv: env.MISSING_RUNTIME_ENV,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        success: false,
        service: 'crpf-api',
        environment: env.NODE_ENV,
        code: 'DATABASE_UNREACHABLE',
        message: err instanceof Error ? err.message : 'Unable to reach PostgreSQL database',
        timestamp: new Date().toISOString(),
      });
    }
  });

  app.use('/api', apiRateLimiter);

  // PostgreSQL-backed HTTP-only session store (guarded cleanly when DB env is unconfigured)
  if (env.DATABASE_URL) {
    const PgSessionStore = connectPgSimple(session);
    const pgPool =
      global.__pgPool ||
      new pg.Pool({
        connectionString: env.DATABASE_URL,
        max: env.IS_VERCEL ? 2 : 10,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 8000,
      });
    if (!global.__pgPool) {
      pgPool.on('error', (err) => {
        console.error('PostgreSQL session pool error:', err.message);
      });
      global.__pgPool = pgPool;
    }

    app.use(
      session({
        store: new PgSessionStore({
          pool: pgPool,
          tableName: 'user_sessions',
          createTableIfMissing: !env.IS_VERCEL,
          pruneSessionInterval: env.IS_VERCEL ? false : 900,
        }),
        name: env.SESSION_COOKIE_NAME,
        secret: env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        rolling: true,
        cookie: {
          httpOnly: true,
          secure: env.IS_PROD,
          sameSite: 'lax',
          maxAge: env.SESSION_MAX_AGE_MS,
        },
      })
    );
  }

  app.use('/api', (req, res, next) => {
    if (!env.DATABASE_URL) {
      res.status(503).json({
        success: false,
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'Backend database is not configured yet. Set DATABASE_URL in Vercel Environment Variables.',
        path: req.path,
      });
      return;
    }
    next();
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/media', mediaRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
