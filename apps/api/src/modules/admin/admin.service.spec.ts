import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let leaderboardService: { rolloverWeeklyLeagues: jest.Mock };
  let prisma: {
    user: {
      count: jest.Mock;
      aggregate: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    refreshToken: {
      updateMany: jest.Mock;
    };
    xpTransaction: {
      create: jest.Mock;
    };
    userLessonProgress: {
      count: jest.Mock;
    };
    timerSolve: {
      count: jest.Mock;
      findMany: jest.Mock;
    };
    curriculumSection: {
      findMany: jest.Mock;
    };
    curriculumLesson: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    algorithm: {
      create: jest.Mock;
      update: jest.Mock;
      findMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const baseUser = {
    id: 'user-1',
    email: 'cuber@example.com',
    username: 'speedcuber',
    passwordHash: 'hash',
    displayName: 'Speed Cuber',
    bio: null,
    avatarUrl: null,
    wcaId: null,
    role: 'USER' as const,
    isBanned: false,
    bannedAt: null,
    isPro: false,
    level: 1,
    totalXp: 100,
    gems: 50,
    hearts: 3,
    heartsUpdatedAt: new Date('2026-12-01T00:00:00.000Z'),
    currentStreak: 2,
    longestStreak: 5,
    lastActiveDate: new Date('2026-12-05T00:00:00.000Z'),
    streakFreezes: 0,
    doubleXpUntil: null,
    leagueTier: 'BRONZE' as const,
    activeCubeSkin: 'STANDARD' as const,
    experienceLevel: null,
    dailyGoalMinutes: 10,
    useInspection: true,
    inspectionVoiceAlerts: true,
    notificationsEnabled: true,
    soundEnabled: true,
    smartCubeEnabled: false,
    timezone: 'UTC',
    onboardingCompleted: true,
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-05T00:00:00.000Z'),
  };

  beforeEach(() => {
    prisma = {
      user: {
        count: jest.fn(),
        aggregate: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        updateMany: jest.fn(),
      },
      xpTransaction: {
        create: jest.fn(),
      },
      userLessonProgress: {
        count: jest.fn(),
      },
      timerSolve: {
        count: jest.fn(),
        findMany: jest.fn(),
      },
      curriculumSection: {
        findMany: jest.fn(),
      },
      curriculumLesson: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      algorithm: {
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
      $transaction: jest.fn((cb: (tx: typeof prisma) => unknown) => cb(prisma)),
    };

    leaderboardService = {
      rolloverWeeklyLeagues: jest.fn(),
    };

    service = new AdminService(prisma as never, leaderboardService as never);
  });

  describe('getAnalyticsOverview', () => {
    it('aggregates platform KPIs, top CFOP phases, and 7-day daily series', async () => {
      const fixedNow = new Date('2026-12-06T12:00:00.000Z');
      prisma.user.count
        .mockResolvedValueOnce(120)
        .mockResolvedValueOnce(15)
        .mockResolvedValueOnce(48);
      prisma.userLessonProgress.count.mockResolvedValue(450);
      prisma.timerSolve.count.mockResolvedValue(2300);
      prisma.user.aggregate.mockResolvedValue({ _sum: { totalXp: 85000 } });
      prisma.curriculumSection.findMany.mockResolvedValue([
        {
          sectionNum: 1,
          phaseCode: 'CROSS',
          phaseName: 'Cross',
          units: [{ lessons: [{ _count: { progress: 10 } }, { _count: { progress: 5 } }] }],
        },
        {
          sectionNum: 2,
          phaseCode: 'F2L',
          phaseName: 'F2L',
          units: [{ lessons: [{ _count: { progress: 25 } }] }],
        },
      ]);
      prisma.user.findMany.mockResolvedValue([
        { createdAt: new Date('2026-12-06T03:00:00.000Z') },
        { createdAt: new Date('2026-12-06T09:00:00.000Z') },
      ]);
      prisma.timerSolve.findMany.mockResolvedValue([
        { solvedAt: new Date('2026-12-05T15:00:00.000Z') },
        { solvedAt: new Date('2026-12-06T10:00:00.000Z') },
      ]);

      const overview = await service.getAnalyticsOverview(fixedNow);

      expect(overview.totalUsers).toBe(120);
      expect(overview.proUsers).toBe(15);
      expect(overview.activeUsers7d).toBe(48);
      expect(overview.totalLessonsCompleted).toBe(450);
      expect(overview.totalSolves).toBe(2300);
      expect(overview.totalXp).toBe(85000);
      expect(overview.topCfopPhases).toEqual([
        { sectionNum: 2, phaseCode: 'F2L', phaseName: 'F2L', completedLessons: 25 },
        { sectionNum: 1, phaseCode: 'CROSS', phaseName: 'Cross', completedLessons: 15 },
      ]);
      expect(overview.dailySeries).toHaveLength(7);
      expect(overview.dailySeries[5]).toEqual({ date: '2026-12-05', signups: 0, solves: 1 });
      expect(overview.dailySeries[6]).toEqual({ date: '2026-12-06', signups: 2, solves: 1 });
    });
  });

  describe('updateUserRole', () => {
    it('prevents self-demotion from ADMIN to USER', async () => {
      await expect(service.updateUserRole('admin-1', 'admin-1', { role: 'USER' })).rejects.toThrow(
        BadRequestException
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('promotes another user to ADMIN', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.user.update.mockResolvedValue({ ...baseUser, role: 'ADMIN' });

      const result = await service.updateUserRole('admin-1', 'user-1', { role: 'ADMIN' });

      expect(result.user.role).toBe('ADMIN');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { role: 'ADMIN' },
      });
    });
  });

  describe('updateUserStatus', () => {
    it('prevents an admin from banning themselves', async () => {
      await expect(
        service.updateUserStatus('admin-1', 'admin-1', { isBanned: true })
      ).rejects.toThrow(BadRequestException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('sets bannedAt and revokes all active refresh tokens when banning a user', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.user.update.mockImplementation(async ({ data }) => ({
        ...baseUser,
        isBanned: data.isBanned,
        bannedAt: data.bannedAt,
      }));
      prisma.refreshToken.updateMany.mockResolvedValue({ count: 3 });

      const result = await service.updateUserStatus('admin-1', 'user-1', { isBanned: true });

      expect(result.user.isBanned).toBe(true);
      expect(result.user.bannedAt).toBeTruthy();
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  describe('grantUserResources', () => {
    it('clamps XP/gems/hearts, recomputes level, and logs ADMIN_GRANT XpTransaction', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.user.update.mockImplementation(async ({ data }) => ({
        ...baseUser,
        ...data,
      }));
      prisma.xpTransaction.create.mockResolvedValue({ id: 'tx-1' });

      const result = await service.grantUserResources('admin-1', 'user-1', {
        xpDelta: 950,
        gemsDelta: -200,
        heartsDelta: 4,
        reason: 'Contest winner reward',
      });

      // 100 + 950 = 1050 XP -> level 3 (floor(1050/500) + 1)
      expect(result.user.totalXp).toBe(1050);
      expect(result.user.level).toBe(3);
      // 50 - 200 clamped to 0
      expect(result.user.gems).toBe(0);
      // 3 + 4 clamped to MAX_HEARTS (5)
      expect(result.user.hearts).toBe(5);
      expect(prisma.xpTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          amount: 950,
          source: 'ADMIN_GRANT',
          referenceId: 'admin-1:Contest winner reward',
        },
      });
    });

    it('skips XpTransaction when xpDelta is 0 and throws NotFoundException for missing user', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(baseUser);
      prisma.user.update.mockImplementation(async ({ data }) => ({
        ...baseUser,
        ...data,
      }));

      await service.grantUserResources('admin-1', 'user-1', {
        xpDelta: 0,
        gemsDelta: 25,
        heartsDelta: 0,
        reason: 'Gem adjustment',
      });
      expect(prisma.xpTransaction.create).not.toHaveBeenCalled();

      prisma.user.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.grantUserResources('admin-1', 'missing', {
          xpDelta: 10,
          gemsDelta: 0,
          heartsDelta: 0,
          reason: 'Missing test',
        })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('curriculum lesson validation', () => {
    it('rejects patch when new options array makes existing correctAnswer out of bounds', async () => {
      prisma.curriculumLesson.findUnique.mockResolvedValue({
        id: 'lesson-1',
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 3,
      });

      await expect(service.updateLesson('lesson-1', { options: ['A', 'B'] })).rejects.toThrow(
        BadRequestException
      );
      expect(prisma.curriculumLesson.update).not.toHaveBeenCalled();
    });

    it('rejects patch when new correctAnswer exceeds existing options length', async () => {
      prisma.curriculumLesson.findUnique.mockResolvedValue({
        id: 'lesson-1',
        options: ['A', 'B'],
        correctAnswer: 0,
      });

      await expect(service.updateLesson('lesson-1', { correctAnswer: 2 })).rejects.toThrow(
        BadRequestException
      );
      expect(prisma.curriculumLesson.update).not.toHaveBeenCalled();
    });
  });

  describe('algorithm difficulty mapping', () => {
    it('maps shared difficulty to Prisma enum on create and back on response', async () => {
      prisma.algorithm.create.mockImplementation(async ({ data }) => data);

      const created = await service.createAlgorithm({
        id: 'oll-27',
        name: 'Sune',
        category: 'OLL',
        subcategory: 'OCLL',
        movesCount: 7,
        notation: "R U R' U R U2 R'",
        triggers: "(R U R' U)",
        recognition: 'Fish shape with headlight',
        difficulty: 'Beginner',
        cubeSituationKey: 'oll_sune',
        sortOrder: 1,
      });

      expect(prisma.algorithm.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ difficulty: 'BEGINNER' }),
      });
      expect(created.difficulty).toBe('Beginner');
    });

    it('filters algorithms by category when provided', async () => {
      prisma.algorithm.findMany.mockResolvedValue([
        {
          id: 'pll-t',
          name: 'T-Perm',
          category: 'PLL',
          subcategory: 'Adjacent',
          movesCount: 14,
          notation: "R U R' U' R' F R2 U' R' U' R U R' F'",
          triggers: "(R U R' U')",
          recognition: 'Headlights on left',
          difficulty: 'INTERMEDIATE',
          cubeSituationKey: 'pll_t',
          sortOrder: 1,
        },
      ]);

      const result = await service.listAlgorithms('PLL');

      expect(prisma.algorithm.findMany).toHaveBeenCalledWith({
        where: { category: 'PLL' },
        orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
      });
      expect(result.items).toHaveLength(1);
      expect(result.items[0]?.difficulty).toBe('Intermediate');
    });
  });

  describe('rolloverWeeklyLeagues', () => {
    it('delegates manual rollover to LeaderboardService', async () => {
      leaderboardService.rolloverWeeklyLeagues.mockResolvedValue({
        processedCohorts: 2,
        promoted: 4,
        demoted: 1,
      });

      const result = await service.rolloverWeeklyLeagues();

      expect(leaderboardService.rolloverWeeklyLeagues).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ processedCohorts: 2, promoted: 4, demoted: 1 });
    });
  });
});
