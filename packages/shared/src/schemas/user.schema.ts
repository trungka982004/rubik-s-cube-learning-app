import { z } from 'zod';
import { usernameSchema } from './auth.schema';

export const experienceLevelSchema = z.enum([
  'never_solved',
  'beginner',
  'intermediate',
  'speedcuber',
]);

export const dailyGoalMinutesSchema = z.union([
  z.literal(5),
  z.literal(10),
  z.literal(15),
  z.literal(30),
]);

export const cubeColorSchemeSchema = z.enum(['standard', 'cyberpunk', 'pastel', 'carbon']);

export const onboardingSchema = z.object({
  experienceLevel: experienceLevelSchema,
  dailyGoalMinutes: dailyGoalMinutesSchema,
  cubeTheme: cubeColorSchemeSchema.default('standard'),
  notificationsEnabled: z.boolean().default(true),
});

export const updateProfileSchema = z.object({
  username: usernameSchema.optional(),
  bio: z.string().trim().max(240).nullable().optional(),
  wcaId: z
    .string()
    .trim()
    .regex(/^\d{4}[A-Z]{4}\d{2}$/, 'WCA ID must follow format YYYYLLLLNN (e.g. 2024NGUY01)')
    .nullable()
    .optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

export const userSettingsSchema = z.object({
  dailyGoalMinutes: dailyGoalMinutesSchema.optional(),
  soundEnabled: z.boolean().optional(),
  useInspection: z.boolean().optional(),
  inspectionVoiceAlerts: z.boolean().optional(),
  notificationsEnabled: z.boolean().optional(),
  activeCubeSkin: cubeColorSchemeSchema.optional(),
  smartCubeEnabled: z.boolean().optional(),
});

export type ExperienceLevel = z.infer<typeof experienceLevelSchema>;
export type DailyGoalMinutes = z.infer<typeof dailyGoalMinutesSchema>;
export type CubeColorScheme = z.infer<typeof cubeColorSchemeSchema>;
export type OnboardingDto = z.infer<typeof onboardingSchema>;
export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
export type UserSettingsDto = z.infer<typeof userSettingsSchema>;
