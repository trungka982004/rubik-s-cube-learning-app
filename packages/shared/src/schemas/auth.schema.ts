import { z } from 'zod';

export const userRoleSchema = z.enum(['USER', 'ADMIN']);

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(
    /^[a-zA-Z0-9_.-]+$/,
    'Username may only contain letters, numbers, underscores, dots, and hyphens'
  );

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters');

export const registerSchema = z.object({
  username: usernameSchema,
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const authUserSchema = z.object({
  id: z.string().min(1),
  username: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
  isBanned: z.boolean().optional(),
  level: z.number().int().min(1),
  totalXP: z.number().int().min(0),
  gems: z.number().int().min(0),
  hearts: z.number().int().min(0).max(5),
  streak: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  isPro: z.boolean(),
  onboardingCompleted: z.boolean(),
  wcaId: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const authResponseSchema = z.object({
  user: authUserSchema,
  accessToken: z.string().optional(),
});

export type UserRole = z.infer<typeof userRoleSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
