import { loginSchema, registerSchema } from '@cubilingo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class RegisterBodyDto extends createZodDto(registerSchema) {}
export class LoginBodyDto extends createZodDto(loginSchema) {}

export const refreshBodySchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export class RefreshBodyDto extends createZodDto(refreshBodySchema) {}
