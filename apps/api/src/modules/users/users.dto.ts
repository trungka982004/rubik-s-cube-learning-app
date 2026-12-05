import { onboardingSchema, updateProfileSchema, userSettingsSchema } from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class UpdateProfileBodyDto extends createZodDto(updateProfileSchema) {}
export class OnboardingBodyDto extends createZodDto(onboardingSchema) {}
export class UserSettingsBodyDto extends createZodDto(userSettingsSchema) {}

export const addFriendSchema = z
  .object({
    username: z.string().trim().min(3).max(30).optional(),
    wcaId: z.string().trim().min(4).max(20).optional(),
    friendUserId: z.string().uuid().optional(),
  })
  .refine((val) => Boolean(val.username || val.wcaId || val.friendUserId), {
    message: 'Provide username, wcaId, or friendUserId',
  });

export class AddFriendBodyDto extends createZodDto(addFriendSchema) {}
