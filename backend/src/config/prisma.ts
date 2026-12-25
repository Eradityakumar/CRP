import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

declare global {
  var __prisma: PrismaClient | undefined;
}

export function getPrisma(): PrismaClient {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      datasources: env.DATABASE_URL ? { db: { url: env.DATABASE_URL } } : undefined,
      log: ['error', 'warn'],
    });
  }
  return global.__prisma;
}

// Lazy proxy defers PrismaClient instantiation until first property access so serverless cold-boot
// diagnostics (/api/health) can report env/engine issues cleanly instead of crashing on module import.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
