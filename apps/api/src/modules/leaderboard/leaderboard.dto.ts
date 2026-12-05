import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const globalLeaderboardQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export class GlobalLeaderboardQueryDto extends createZodDto(globalLeaderboardQuerySchema) {}
