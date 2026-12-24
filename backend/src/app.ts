import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pg from 'pg';
import { env } from './config/env.js';
import { apiRateLimiter } from './middleware/rateLimit.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import mediaRoutes from './routes/media.routes.js';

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
  app.use('/api', apiRateLimiter);

  // PostgreSQL-backed HTTP-only session store
  const PgSessionStore = connectPgSimple(session);
  const pgPool = new pg.Pool({ connectionString: env.DATABASE_URL });

  app.use(
    session({
      store: new PgSessionStore({
        pool: pgPool,
        tableName: 'user_sessions',
        createTableIfMissing: true,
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

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'crpf-api',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/media', mediaRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
