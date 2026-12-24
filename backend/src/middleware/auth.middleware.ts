import { NextFunction, Request, Response } from 'express';
import crypto from 'node:crypto';
import { RoleName } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    role?: RoleName;
    csrfToken?: string;
    lastActiveAt?: number;
  }
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: RoleName;
  mustChangePassword: boolean;
}

declare global {
  namespace Express {
    interface Request {
      currentUser?: AuthenticatedUser;
    }
  }
}

export function ensureCsrfToken(req: Request): string {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return req.session.csrfToken;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return next(new UnauthorizedError('Please sign in to access the administration portal.'));
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      req.session.destroy(() => undefined);
      return next(new UnauthorizedError('Your session is no longer valid.'));
    }

    req.currentUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role.name,
      mustChangePassword: user.mustChangePassword,
    };

    req.session.lastActiveAt = Date.now();
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.currentUser) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!allowedRoles.includes(req.currentUser.role)) {
      return next(new ForbiddenError('Insufficient role permissions for this operation.'));
    }
    next();
  };
}

export function requireCsrf(req: Request, _res: Response, next: NextFunction): void {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) {
    return next();
  }

  const sessionToken = req.session?.csrfToken;
  const headerToken = req.get('x-csrf-token');

  if (!sessionToken || !headerToken) {
    return next(new ForbiddenError('Missing CSRF security token. Please refresh and try again.'));
  }

  const a = Buffer.from(sessionToken, 'utf8');
  const b = Buffer.from(headerToken, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return next(new ForbiddenError('Invalid CSRF security token.'));
  }

  next();
}
