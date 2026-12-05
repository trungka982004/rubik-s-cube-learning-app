import { describe, expect, it } from 'vitest';
import {
  batchSyncSolvesSchema,
  createSolveSchema,
  lessonAttemptSchema,
  loginSchema,
  onboardingSchema,
  recordDrillSchema,
  registerSchema,
  shopPurchaseSchema,
  updateProfileSchema,
} from './index';

describe('shared Zod DTO schemas', () => {
  it('validates auth register & login payloads', () => {
    const reg = registerSchema.parse({
      username: 'cuber_pro',
      email: '  Cuber@Example.com ',
      password: 'supersecretpassword',
    });
    expect(reg.email).toBe('cuber@example.com');

    expect(() =>
      registerSchema.parse({
        username: 'ab',
        email: 'bad-email',
        password: 'short',
      })
    ).toThrow();

    expect(loginSchema.parse({ email: 'a@b.com', password: 'pw' })).toEqual({
      email: 'a@b.com',
      password: 'pw',
    });
  });

  it('validates onboarding & WCA ID profile updates', () => {
    const onboard = onboardingSchema.parse({
      experienceLevel: 'beginner',
      dailyGoalMinutes: 15,
    });
    expect(onboard.cubeTheme).toBe('standard');
    expect(onboard.notificationsEnabled).toBe(true);

    expect(updateProfileSchema.parse({ wcaId: '2024NGUY01' }).wcaId).toBe('2024NGUY01');
    expect(() => updateProfileSchema.parse({ wcaId: 'INVALID' })).toThrow();
  });

  it('validates lesson attempts, WCA solves, drills, and shop purchases', () => {
    expect(lessonAttemptSchema.parse({ selectedOptionIndex: 2 })).toEqual({
      selectedOptionIndex: 2,
      timeSpentSeconds: 0,
    });

    const solve = createSolveSchema.parse({
      clientId: '550e8400-e29b-41d4-a716-446655440000',
      cubeType: '3x3',
      timeMs: 14_520,
      scramble: "R U R' U' F2 D L2 B'",
    });
    expect(solve.penalty).toBe('none');
    expect(solve.inspectionUsed).toBe(true);

    expect(batchSyncSolvesSchema.parse({ solves: [solve] }).solves).toHaveLength(1);
    expect(recordDrillSchema.parse({ timeMs: 1850 })).toEqual({ timeMs: 1850, accurate: true });
    expect(shopPurchaseSchema.parse({ itemSlug: 'freeze' })).toEqual({
      itemSlug: 'freeze',
      quantity: 1,
    });
  });
});
