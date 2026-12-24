import express from 'express';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { prisma } from './config/prisma.js';

let app: express.Express;

try {
  app = createApp();
} catch (bootErr) {
  logger.error('CRPF backend boot failed', { error: bootErr });
  const fallback = express();
  fallback.use('/api', (_req, res) => {
    res.status(503).json({
      success: false,
      code: 'BACKEND_BOOT_ERROR',
      message: bootErr instanceof Error ? bootErr.message : 'Backend initialization failed',
    });
  });
  app = fallback;
}

if (process.env.VERCEL !== '1') {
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
}

export default app;
