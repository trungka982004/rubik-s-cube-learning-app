import {
  algorithmCategorySchema,
  algorithmDifficultySchema,
  recordDrillSchema,
  toggleMasterySchema,
} from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ToggleMasteryBodyDto extends createZodDto(toggleMasterySchema) {}
export class RecordDrillBodyDto extends createZodDto(recordDrillSchema) {}

export const listAlgorithmsQuerySchema = z.object({
  category: algorithmCategorySchema.optional(),
  difficulty: algorithmDifficultySchema.optional(),
  mastery: z.enum(['ALL', 'MASTERED', 'LEARNING']).default('ALL'),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export class ListAlgorithmsQueryDto extends createZodDto(listAlgorithmsQuerySchema) {}
