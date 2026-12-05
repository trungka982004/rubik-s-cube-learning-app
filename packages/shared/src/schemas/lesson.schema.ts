import { z } from 'zod';

export const cfopPhaseCodeSchema = z.enum(['CROSS', 'F2L', 'ADV_F2L', 'OLL', 'PLL']);

export const lessonIdSchema = z.string().trim().min(1, 'Lesson ID is required').max(64);

export const lessonAttemptSchema = z.object({
  selectedOptionIndex: z.number().int().min(0).max(10),
  timeSpentSeconds: z.number().int().min(0).max(3600).default(0),
});

export const lessonAttemptResponseSchema = z.object({
  lessonId: z.string(),
  correct: z.boolean(),
  correctAnswerIndex: z.number().int().min(0),
  explanation: z.string(),
  xpAwarded: z.number().int().min(0),
  gemsAwarded: z.number().int().min(0),
  heartsRemaining: z.number().int().min(0).max(5),
  totalXP: z.number().int().min(0),
  level: z.number().int().min(1),
  streak: z.number().int().min(0),
  completed: z.boolean(),
});

export const chestClaimSchema = z.object({
  lessonId: lessonIdSchema,
});

export const guestLessonProgressItemSchema = z.object({
  lessonId: lessonIdSchema,
  completed: z.boolean(),
  score: z.number().int().min(0).max(100).optional(),
  attempts: z.number().int().min(1).default(1),
  completedAt: z.string().datetime().optional(),
});

export const guestProgressSyncSchema = z.object({
  completedLessons: z.array(guestLessonProgressItemSchema).max(200),
});

export type CFOPPhaseCode = z.infer<typeof cfopPhaseCodeSchema>;
export type LessonAttemptDto = z.infer<typeof lessonAttemptSchema>;
export type LessonAttemptResponse = z.infer<typeof lessonAttemptResponseSchema>;
export type ChestClaimDto = z.infer<typeof chestClaimSchema>;
export type GuestProgressSyncDto = z.infer<typeof guestProgressSyncSchema>;
