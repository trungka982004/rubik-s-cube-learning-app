import { z } from 'zod';

export const algorithmCategorySchema = z.enum(['F2L', 'OLL', 'PLL']);
export const algorithmDifficultySchema = z.enum(['Beginner', 'Intermediate', 'Advanced']);

export const toggleMasterySchema = z.object({
  mastered: z.boolean(),
});

export const recordDrillSchema = z.object({
  timeMs: z.number().int().min(50).max(600_000),
  accurate: z.boolean().default(true),
});

export type AlgorithmCategory = z.infer<typeof algorithmCategorySchema>;
export type AlgorithmDifficulty = z.infer<typeof algorithmDifficultySchema>;
export type ToggleMasteryDto = z.infer<typeof toggleMasterySchema>;
export type RecordDrillDto = z.infer<typeof recordDrillSchema>;
