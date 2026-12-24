import { Router } from 'express';
import { RoleName } from '@prisma/client';
import { servePrivateMedia, servePublicMedia } from '../controllers/media.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/public/:filename', asyncHandler(servePublicMedia));
router.get(
  '/private/:filename',
  requireAuth,
  requireRole(RoleName.SUPER_ADMIN, RoleName.APPLICATION_MANAGER),
  asyncHandler(servePrivateMedia)
);

export default router;
