import { guestProgressSyncSchema, lessonAttemptSchema } from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';

export class LessonAttemptBodyDto extends createZodDto(lessonAttemptSchema) {}
export class GuestProgressSyncBodyDto extends createZodDto(guestProgressSyncSchema) {}
