import { Request } from 'express';
import { prisma } from '../config/prisma.js';
import { logger } from '../config/logger.js';

export async function recordAuditLog(params: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  req?: Request;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId || null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        detailsJson: (params.details || {}) as object,
        ipAddress: params.req?.ip || null,
        userAgent: params.req?.get('user-agent')?.slice(0, 255) || null,
      },
    });
  } catch (error) {
    logger.error('Failed to record audit log', { error, action: params.action });
  }
}
