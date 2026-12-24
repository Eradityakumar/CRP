import { Router } from 'express';
import { RoleName } from '@prisma/client';
import {
  changePassword,
  createUser,
  deleteUser,
  getCsrfToken,
  getMe,
  listUsers,
  login,
  logout,
  updateUser,
} from '../controllers/auth.controller.js';
import { requireAuth, requireCsrf, requireRole } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';
import {
  changePasswordSchema,
  createUserSchema,
  loginSchema,
  updateUserSchema,
} from '../validators/auth.validator.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/csrf-token', asyncHandler(getCsrfToken));
router.post('/login', authRateLimiter, validateBody(loginSchema), asyncHandler(login));
router.post('/logout', requireAuth, requireCsrf, asyncHandler(logout));
router.get('/me', requireAuth, asyncHandler(getMe));
router.post('/change-password', requireAuth, requireCsrf, validateBody(changePasswordSchema), asyncHandler(changePassword));

// Strictly SUPER_ADMIN only; no public administrator registration exists
router.get('/users', requireAuth, requireRole(RoleName.SUPER_ADMIN), asyncHandler(listUsers));
router.post('/users', requireAuth, requireCsrf, requireRole(RoleName.SUPER_ADMIN), validateBody(createUserSchema), asyncHandler(createUser));
router.patch('/users/:id', requireAuth, requireCsrf, requireRole(RoleName.SUPER_ADMIN), validateBody(updateUserSchema), asyncHandler(updateUser));
router.delete('/users/:id', requireAuth, requireCsrf, requireRole(RoleName.SUPER_ADMIN), asyncHandler(deleteUser));

export default router;
