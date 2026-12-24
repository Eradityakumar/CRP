import { z } from 'zod';
import { RoleName } from '@prisma/client';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(160),
  password: z.string().min(1, 'Password is required').max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(12, 'New password must be at least 12 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one digit')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

export const createUserSchema = z.object({
  email: z.string().trim().email('Valid email required').max(160),
  fullName: z.string().trim().min(2, 'Full name required').max(120),
  roleName: z.nativeEnum(RoleName),
  password: changePasswordSchema.shape.newPassword,
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  roleName: z.nativeEnum(RoleName).optional(),
  isActive: z.boolean().optional(),
  resetPassword: changePasswordSchema.shape.newPassword.optional(),
});
