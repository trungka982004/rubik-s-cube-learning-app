import {
  batchSyncSolvesSchema,
  createSolveSchema,
  solveStatsQuerySchema,
  updateSolvePenaltySchema,
  wcaCubeTypeSchema,
} from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class CreateSolveBodyDto extends createZodDto(createSolveSchema) {}
export class UpdateSolvePenaltyBodyDto extends createZodDto(updateSolvePenaltySchema) {}
export class BatchSyncSolvesBodyDto extends createZodDto(batchSyncSolvesSchema) {}
export class SolveStatsQueryDtoClass extends createZodDto(solveStatsQuerySchema) {}

export const listSolvesQuerySchema = z.object({
  cubeType: wcaCubeTypeSchema.optional(),
  sessionId: z.string().min(1).optional(),
  cursor: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export class ListSolvesQueryDto extends createZodDto(listSolvesQuerySchema) {}
