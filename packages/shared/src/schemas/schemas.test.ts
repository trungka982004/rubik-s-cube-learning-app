import { describe, expect, it } from 'vitest';
import { CUBE_SITUATION_KEYS } from '../index';
import {
  adminAchievementInputSchema,
  adminAchievementPatchSchema,
  adminAlgorithmInputSchema,
  adminAlgorithmPatchSchema,
  adminDailyQuestInputSchema,
  adminDailyQuestPatchSchema,
  adminGrantUserResourcesSchema,
  adminLessonInputSchema,
  adminLessonPatchSchema,
  adminSectionInputSchema,
  adminSectionPatchSchema,
  adminShopItemInputSchema,
  adminShopItemPatchSchema,
  adminUnitInputSchema,
  adminUnitPatchSchema,
  adminUpdateUserRoleSchema,
  adminUpdateUserStatusSchema,
  adminUsersQuerySchema,
  authUserSchema,
  batchSyncSolvesSchema,
  createSolveSchema,
  lessonAttemptSchema,
  loginSchema,
  onboardingSchema,
  recordDrillSchema,
  registerSchema,
  shopPurchaseSchema,
  updateProfileSchema,
  userRoleSchema,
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

  it('exports CUBE_SITUATION_KEYS and validates authUserSchema role/isBanned', () => {
    expect(CUBE_SITUATION_KEYS.length).toBeGreaterThanOrEqual(12);
    expect(CUBE_SITUATION_KEYS).toContain('daisy_complete');
    expect(CUBE_SITUATION_KEYS).toContain('oll_sune');
    expect(CUBE_SITUATION_KEYS).toContain('solved');

    expect(userRoleSchema.parse('ADMIN')).toBe('ADMIN');
    expect(() => userRoleSchema.parse('SUPERADMIN')).toThrow();

    const user = authUserSchema.parse({
      id: 'usr_1',
      username: 'admin_cuber',
      email: 'admin@cubilingo.com',
      role: 'ADMIN',
      isBanned: false,
      level: 5,
      totalXP: 1200,
      gems: 350,
      hearts: 5,
      streak: 7,
      longestStreak: 14,
      isPro: true,
      onboardingCompleted: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
    expect(user.role).toBe('ADMIN');
    expect(user.isBanned).toBe(false);
  });

  it('validates admin user query, role, status, and resource grant schemas', () => {
    expect(adminUsersQuerySchema.parse({})).toEqual({
      limit: 20,
      offset: 0,
    });
    expect(
      adminUsersQuerySchema.parse({
        search: 'cuber',
        role: 'USER',
        isPro: 'false',
        isBanned: 'true',
        limit: '50',
        offset: '10',
      })
    ).toEqual({
      search: 'cuber',
      role: 'USER',
      isPro: false,
      isBanned: true,
      limit: 50,
      offset: 10,
    });
    expect(() => adminUsersQuerySchema.parse({ limit: 101 })).toThrow();

    expect(adminUpdateUserRoleSchema.parse({ role: 'ADMIN' })).toEqual({ role: 'ADMIN' });

    expect(adminUpdateUserStatusSchema.parse({ isBanned: true })).toEqual({ isBanned: true });
    expect(adminUpdateUserStatusSchema.parse({ isPro: false })).toEqual({ isPro: false });
    expect(() => adminUpdateUserStatusSchema.parse({})).toThrow();

    expect(
      adminGrantUserResourcesSchema.parse({
        xpDelta: 500,
        reason: 'Event winner reward',
      })
    ).toEqual({
      xpDelta: 500,
      gemsDelta: 0,
      heartsDelta: 0,
      reason: 'Event winner reward',
    });
    expect(() =>
      adminGrantUserResourcesSchema.parse({
        xpDelta: 100,
        reason: 'no',
      })
    ).toThrow();
    expect(() =>
      adminGrantUserResourcesSchema.parse({
        heartsDelta: 6,
        reason: 'Too many hearts',
      })
    ).toThrow();
  });

  it('validates admin curriculum schemas including coreFormulas and lesson correctAnswer bounds', () => {
    const section = adminSectionInputSchema.parse({
      id: 'sec-1',
      sectionNum: 1,
      phaseCode: 'CROSS',
      phaseName: 'PHẦN 1: DẤU THẬP TRẮNG',
      title: 'Khởi Đầu & Dấu Thập Trắng',
      description: 'Làm quen ký hiệu Rubik',
      accentColor: '#58CC02',
      bevelColor: '#46A302',
      bgColor: '#EAF9D9',
    });
    expect(section.phaseCode).toBe('CROSS');
    expect(adminSectionPatchSchema.parse({ title: 'Updated Section' })).toEqual({
      title: 'Updated Section',
    });

    const unit = adminUnitInputSchema.parse({
      id: 'u1-1',
      sectionId: 'sec-1',
      sectionNum: 1,
      unitNum: 1,
      phaseCode: 'CROSS',
      phaseName: 'CỬA 1',
      title: 'Ký Hiệu & Cơ Chế Xoay',
      description: 'Nắm vững 6 mặt U, D, L, R, F, B',
      accentColor: '#58CC02',
      bevelColor: '#46A302',
      bgColor: '#EAF9D9',
      guideSummary: 'Ký hiệu quy ước quốc tế WCA.',
      guideTips: ['Chữ cái đơn là xoay 90° theo chiều kim đồng hồ.'],
      coreFormulas: [{ name: 'Xoay mặt Trên', formula: "U / U' / U2" }],
    });
    expect(unit.coreFormulas).toEqual([{ name: 'Xoay mặt Trên', formula: "U / U' / U2" }]);
    expect(adminUnitPatchSchema.parse({ title: 'Renamed Unit' })).toEqual({
      title: 'Renamed Unit',
    });

    const lesson = adminLessonInputSchema.parse({
      id: '1-1-1',
      unitId: 'u1-1',
      sectionNum: 1,
      unitNum: 1,
      lessonNum: 1,
      globalOrder: 1,
      title: 'Nhận Diện 6 Mặt Khối',
      subtitle: 'Ý nghĩa ký hiệu U, D, L, R, F, B',
      question: 'Chữ cái R đại diện cho mặt nào?',
      options: ['Right', 'Front', 'Back', 'Up'],
      correctAnswer: 0,
      explanation: 'R là viết tắt của Right.',
      xpReward: 20,
      cubeSituationKey: 'daisy_complete',
    });
    expect(lesson.nodeType).toBe('STANDARD');
    expect(lesson.gemReward).toBe(0);

    expect(() =>
      adminLessonInputSchema.parse({
        id: '1-1-2',
        unitId: 'u1-1',
        sectionNum: 1,
        unitNum: 1,
        lessonNum: 2,
        globalOrder: 2,
        title: 'Invalid Bounds',
        subtitle: 'Sub',
        question: 'Q?',
        options: ['A', 'B'],
        correctAnswer: 2,
        explanation: 'Out of bounds',
        xpReward: 20,
      })
    ).toThrow();

    expect(() =>
      adminLessonInputSchema.parse({
        id: '1-1-3',
        unitId: 'u1-1',
        sectionNum: 1,
        unitNum: 1,
        lessonNum: 3,
        globalOrder: 3,
        title: 'Invalid Situation',
        subtitle: 'Sub',
        question: 'Q?',
        options: ['A', 'B'],
        correctAnswer: 0,
        explanation: 'Invalid situation key',
        xpReward: 20,
        cubeSituationKey: 'unknown_key',
      })
    ).toThrow();

    expect(adminLessonPatchSchema.parse({ title: 'Patched Title' })).toEqual({
      title: 'Patched Title',
    });
    expect(() =>
      adminLessonPatchSchema.parse({
        options: ['A', 'B'],
        correctAnswer: 3,
      })
    ).toThrow();
  });

  it('validates admin content schemas (algorithms, shop items, achievements, daily quests)', () => {
    const algo = adminAlgorithmInputSchema.parse({
      id: 'oll-sune',
      name: 'Sune',
      category: 'OLL',
      movesCount: 7,
      notation: "R U R' U R U2 R'",
      triggers: "R U R'",
      recognition: 'Fish pointing bottom-left',
      difficulty: 'Beginner',
      cubeSituationKey: 'oll_sune',
    });
    expect(algo.sortOrder).toBe(0);
    expect(adminAlgorithmPatchSchema.parse({ movesCount: 8 })).toEqual({ movesCount: 8 });

    const shopItem = adminShopItemInputSchema.parse({
      id: 'freeze',
      name: 'Streak Freeze',
      description: 'Protects your streak for 1 day',
      icon: '🧊',
      priceGems: 200,
      itemType: 'STREAK_FREEZE',
    });
    expect(shopItem.isActive).toBe(true);
    expect(adminShopItemPatchSchema.parse({ priceGems: 250 })).toEqual({ priceGems: 250 });

    const achievement = adminAchievementInputSchema.parse({
      id: 'ach-first',
      title: 'First Solve',
      description: 'Complete your first solve',
      icon: '⏱️',
      conditionKey: 'first_solve',
      targetValue: 1,
      xpReward: 25,
      gemReward: 10,
    });
    expect(achievement.color).toBe('#58CC02');
    expect(adminAchievementPatchSchema.parse({ xpReward: 50 })).toEqual({ xpReward: 50 });

    const quest = adminDailyQuestInputSchema.parse({
      date: '2026-12-06',
      code: 'complete_3_lessons',
      title: 'Complete 3 lessons today',
      targetValue: 3,
      xpReward: 50,
      gemReward: 20,
    });
    expect(quest.date).toBe('2026-12-06');
    expect(() =>
      adminDailyQuestInputSchema.parse({
        date: '12/06/2026',
        code: 'bad_date',
        title: 'Bad Date',
        targetValue: 1,
        xpReward: 10,
        gemReward: 5,
      })
    ).toThrow();
    expect(adminDailyQuestPatchSchema.parse({ targetValue: 5 })).toEqual({ targetValue: 5 });
  });
});
