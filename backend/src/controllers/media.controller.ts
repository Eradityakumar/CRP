import { Request, Response } from 'express';
import path from 'node:path';
import { prisma } from '../config/prisma.js';
import { NotFoundError, UnauthorizedError } from '../utils/errors.js';
import { readAssetStreamOrUrl } from '../services/storage.service.js';

export async function servePublicMedia(req: Request, res: Response): Promise<void> {
  const filename = path.basename(String(req.params.filename || ''));
  const asset = await prisma.mediaAsset.findFirst({
    where: { filename, isPrivate: false },
  });

  if (!asset) {
    throw new NotFoundError('Media file not found.');
  }

  const target = await readAssetStreamOrUrl(asset);
  if (target.type === 'redirect') {
    res.redirect(target.redirectUrl);
    return;
  }

  res.setHeader('Content-Type', asset.mimeType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(target.filePath);
}

export async function servePrivateMedia(req: Request, res: Response): Promise<void> {
  if (!req.currentUser) {
    throw new UnauthorizedError('Authentication required to access confidential files.');
  }

  const filename = path.basename(String(req.params.filename || ''));
  const asset = await prisma.mediaAsset.findFirst({
    where: { filename, isPrivate: true },
  });

  if (!asset) {
    throw new NotFoundError('Confidential document not found.');
  }

  const target = await readAssetStreamOrUrl(asset);
  if (target.type === 'redirect') {
    res.redirect(target.redirectUrl);
    return;
  }

  res.setHeader('Content-Type', asset.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(asset.originalName)}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(target.filePath);
}
