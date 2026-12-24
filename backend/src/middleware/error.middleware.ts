import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Uploaded file exceeds the ${env.MAX_UPLOAD_SIZE_MB}MB size limit.`
        : `File upload error: ${err.message}`;
    res.status(400).json({
      success: false,
      code: 'UPLOAD_ERROR',
      message,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        success: false,
        code: 'DUPLICATE_RECORD',
        message: 'A record with this unique identifier or slug already exists.',
      });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        code: 'NOT_FOUND',
        message: 'The requested record does not exist.',
      });
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({
        success: false,
        code: 'REFERENCE_CONSTRAINT',
        message: 'Cannot complete operation because this record is referenced by other entries.',
      });
      return;
    }
  }

  logger.error('Unhandled server error', {
    method: req.method,
    url: req.originalUrl,
    error: err instanceof Error ? { message: err.message, stack: err.stack } : err,
  });

  res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: env.IS_PROD
      ? 'An unexpected server error occurred. Please try again later.'
      : err instanceof Error
        ? err.message
        : 'Internal server error',
  });
}
