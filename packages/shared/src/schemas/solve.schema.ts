import { z } from 'zod';
import { SOLVE_PENALTIES, WCA_CUBE_TYPES } from '../cube/wcaScrambler';

export const wcaCubeTypeSchema = z.enum(WCA_CUBE_TYPES);
export const solvePenaltySchema = z.enum(SOLVE_PENALTIES);

export const cfopSplitsSchema = z.object({
  crossMs: z.number().int().min(0).max(600_000),
  f2lMs: z.number().int().min(0).max(600_000),
  ollMs: z.number().int().min(0).max(600_000),
  pllMs: z.number().int().min(0).max(600_000),
});

export const createSolveSchema = z.object({
  /** Client-generated UUID for idempotent offline batch sync */
  clientId: z.string().uuid().optional(),
  sessionId: z.string().min(1).optional(),
  cubeType: wcaCubeTypeSchema,
  /** Raw solve duration in ms (before +2 penalty) */
  timeMs: z.number().int().min(100).max(3_600_000),
  scramble: z.string().trim().min(3).max(500),
  penalty: solvePenaltySchema.default('none'),
  inspectionUsed: z.boolean().default(true),
  splits: cfopSplitsSchema.optional(),
  solvedAt: z.string().datetime().optional(),
});

export const updateSolvePenaltySchema = z.object({
  penalty: solvePenaltySchema,
});

export const batchSyncSolvesSchema = z.object({
  solves: z.array(createSolveSchema).min(1).max(200),
});

export const solveStatsQuerySchema = z.object({
  cubeType: wcaCubeTypeSchema.default('3x3'),
  range: z.enum(['7d', '30d', '90d', 'all']).default('30d'),
});

export type CFOPSplits = z.infer<typeof cfopSplitsSchema>;
export type CreateSolveDto = z.infer<typeof createSolveSchema>;
export type UpdateSolvePenaltyDto = z.infer<typeof updateSolvePenaltySchema>;
export type BatchSyncSolvesDto = z.infer<typeof batchSyncSolvesSchema>;
export type SolveStatsQueryDto = z.infer<typeof solveStatsQuerySchema>;
