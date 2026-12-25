import express from 'express';

const app = express();
let cachedRouter: express.Express | null = null;
let bootFailure: { message: string; name?: string } | null = null;
let initPromise: Promise<express.Express> | null = null;

async function ensureApp(): Promise<express.Express> {
  if (cachedRouter) return cachedRouter;
  if (!initPromise) {
    initPromise = (async () => {
      const { createApp } = await import('./app.js');
      cachedRouter = createApp();
      return cachedRouter;
    })();
  }
  return initPromise;
}

app.get('/api/ping', (_req, res) => {
  res.json({
    ok: true,
    vercel: process.env.VERCEL === '1',
    node: process.version,
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    timestamp: new Date().toISOString(),
  });
});

app.use(async (req, res, next) => {
  try {
    const innerApp = await ensureApp();
    innerApp(req, res, next);
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    bootFailure = { name: error.name, message: error.message };
    res.status(503).json({
      success: false,
      code: 'BACKEND_BOOT_ERROR',
      error: bootFailure,
      timestamp: new Date().toISOString(),
    });
  }
});

if (process.env.VERCEL !== '1') {
  ensureApp()
    .then(async () => {
      const { env } = await import('./config/env.js');
      const { logger } = await import('./config/logger.js');
      const { prisma } = await import('./config/prisma.js');

      const server = app.listen(env.PORT, () => {
        logger.info(`CRPF Backend API listening on port ${env.PORT} (${env.NODE_ENV})`);
      });

      const shutdown = async (signal: string) => {
        logger.info(`${signal} received. Closing server gracefully...`);
        server.close(async () => {
          await prisma.$disconnect();
          process.exit(0);
        });
      };

      process.on('SIGINT', () => shutdown('SIGINT'));
      process.on('SIGTERM', () => shutdown('SIGTERM'));
    })
    .catch((err) => {
      console.error('Failed to boot CRPF backend server:', err);
      process.exit(1);
    });
}

export default app;
