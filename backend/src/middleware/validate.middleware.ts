import { NextFunction, Request, Response } from 'express';
import { z, ZodTypeDef } from 'zod';
import { BadRequestError } from '../utils/errors.js';

export function validateBody<T>(schema: z.ZodType<T, ZodTypeDef, unknown>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(
        new BadRequestError('Validation failed. Please review the highlighted fields.', parsed.error.flatten().fieldErrors)
      );
    }
    req.body = parsed.data;
    next();
  };
}

export function validateQuery<T>(schema: z.ZodType<T, ZodTypeDef, unknown>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      return next(new BadRequestError('Invalid query parameters.', parsed.error.flatten().fieldErrors));
    }
    (req as Request & { validatedQuery: T }).validatedQuery = parsed.data;
    next();
  };
}

export function checkHoneypot(req: Request, _res: Response, next: NextFunction): void {
  const honeypot = req.body?.websiteUrl ?? req.body?.honeypot ?? '';
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    return next(new BadRequestError('Spam protection triggered. Submission rejected.'));
  }
  next();
}
