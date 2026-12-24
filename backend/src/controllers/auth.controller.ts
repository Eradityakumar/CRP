import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors.js';
import { ensureCsrfToken } from '../middleware/auth.middleware.js';
import { recordAuditLog } from '../services/audit.service.js';
import { env } from '../config/env.js';

// Lazy-load native bcrypt so cold starts on public routes never load native bindings unnecessarily
async function getBcrypt() {
  const mod = await import('bcrypt');
  return mod.default ?? mod;
}

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

export async function getCsrfToken(req: Request, res: Response): Promise<void> {
  const csrfToken = ensureCsrfToken(req);
  res.json({ success: true, data: { csrfToken } });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };
  const normalizedEmail = email.toLowerCase().trim();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { role: true },
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ForbiddenError('This administrator account has been deactivated.');
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    throw new UnauthorizedError(`Account temporarily locked due to repeated failed attempts. Try again in ${minutesLeft} minute(s).`);
  }

  const bcrypt = await getBcrypt();
  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    const nextFailed = user.failedLoginAttempts + 1;
    const lockAccount = nextFailed >= MAX_FAILED_ATTEMPTS;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: lockAccount ? 0 : nextFailed,
        lockedUntil: lockAccount ? new Date(Date.now() + LOCK_DURATION_MS) : null,
      },
    });
    await recordAuditLog({
      userId: user.id,
      action: 'LOGIN_FAILED',
      entityType: 'User',
      entityId: user.id,
      details: { locked: lockAccount },
      req,
    });
    throw new UnauthorizedError(
      lockAccount
        ? 'Account locked for 15 minutes due to multiple failed sign-in attempts.'
        : 'Invalid email or password.'
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
    },
  });

  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      req.session.role = user.role.name;
      req.session.lastActiveAt = Date.now();
      ensureCsrfToken(req);
      req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        resolve();
      });
    });
  });

  await recordAuditLog({
    userId: user.id,
    action: 'LOGIN_SUCCESS',
    entityType: 'User',
    entityId: user.id,
    req,
  });

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.name,
        roleLabel: user.role.label,
        mustChangePassword: user.mustChangePassword,
      },
      csrfToken: req.session.csrfToken,
    },
  });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const userId = req.currentUser?.id;
  if (userId) {
    await recordAuditLog({
      userId,
      action: 'LOGOUT',
      entityType: 'User',
      entityId: userId,
      req,
    });
  }

  await new Promise<void>((resolve) => {
    req.session.destroy(() => resolve());
  });

  res.clearCookie(env.SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.IS_PROD,
  });

  res.json({ success: true, message: 'Signed out successfully.' });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const csrfToken = ensureCsrfToken(req);
  if (!req.currentUser) {
    throw new UnauthorizedError();
  }
  const user = await prisma.user.findUnique({
    where: { id: req.currentUser.id },
    include: { role: true },
  });
  if (!user) throw new UnauthorizedError();

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role.name,
        roleLabel: user.role.label,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: user.lastLoginAt,
      },
      csrfToken,
    },
  });
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  if (!req.currentUser) throw new UnauthorizedError();
  const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };

  const user = await prisma.user.findUnique({ where: { id: req.currentUser.id } });
  if (!user) throw new NotFoundError('User not found');

  const bcrypt = await getBcrypt();
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new BadRequestError('Current password is incorrect.');
  }

  if (currentPassword === newPassword) {
    throw new BadRequestError('New password must be different from your current password.');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, mustChangePassword: false },
  });

  await recordAuditLog({
    userId: user.id,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user.id,
    req,
  });

  res.json({ success: true, message: 'Password updated successfully.' });
}

export async function listUsers(_req: Request, res: Response): Promise<void> {
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json({
    success: true,
    data: users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      role: u.role.name,
      roleLabel: u.role.label,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    })),
  });
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const { email, fullName, roleName, password, isActive } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new ConflictError('An administrator with this email already exists.');
  }

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) {
    throw new BadRequestError('Invalid role specified.');
  }

  const bcrypt = await getBcrypt();
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const created = await prisma.user.create({
    data: {
      email: normalizedEmail,
      fullName,
      roleId: role.id,
      passwordHash,
      isActive: isActive ?? true,
      mustChangePassword: true,
    },
    include: { role: true },
  });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'USER_CREATED',
    entityType: 'User',
    entityId: created.id,
    details: { email: created.email, role: created.role.name },
    req,
  });

  res.status(201).json({
    success: true,
    data: {
      id: created.id,
      email: created.email,
      fullName: created.fullName,
      role: created.role.name,
      roleLabel: created.role.label,
      isActive: created.isActive,
      createdAt: created.createdAt,
    },
  });
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const { fullName, roleName, isActive, resetPassword } = req.body;

  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) throw new NotFoundError('Administrator account not found.');

  if (target.id === req.currentUser?.id && isActive === false) {
    throw new BadRequestError('You cannot deactivate your own active account.');
  }

  let roleId = target.roleId;
  if (roleName) {
    if (target.id === req.currentUser?.id && roleName !== target.role.name) {
      throw new BadRequestError('You cannot change your own role.');
    }
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) throw new BadRequestError('Invalid role.');
    roleId = role.id;
  }

  const data: Record<string, unknown> = {};
  if (fullName !== undefined) data.fullName = fullName;
  if (roleId !== target.roleId) data.roleId = roleId;
  if (isActive !== undefined) data.isActive = isActive;
  if (resetPassword) {
    const bcrypt = await getBcrypt();
    data.passwordHash = await bcrypt.hash(resetPassword, BCRYPT_ROUNDS);
    data.mustChangePassword = true;
    data.failedLoginAttempts = 0;
    data.lockedUntil = null;
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    include: { role: true },
  });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'USER_UPDATED',
    entityType: 'User',
    entityId: updated.id,
    details: { role: updated.role.name, isActive: updated.isActive, passwordReset: Boolean(resetPassword) },
    req,
  });

  res.json({
    success: true,
    data: {
      id: updated.id,
      email: updated.email,
      fullName: updated.fullName,
      role: updated.role.name,
      roleLabel: updated.role.label,
      isActive: updated.isActive,
      lastLoginAt: updated.lastLoginAt,
    },
  });
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (id === req.currentUser?.id) {
    throw new BadRequestError('You cannot delete your own account.');
  }
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw new NotFoundError('Administrator account not found.');

  await prisma.user.delete({ where: { id } });

  await recordAuditLog({
    userId: req.currentUser?.id,
    action: 'USER_DELETED',
    entityType: 'User',
    entityId: id,
    details: { email: target.email },
    req,
  });

  res.json({ success: true, message: 'Administrator account removed.' });
}
