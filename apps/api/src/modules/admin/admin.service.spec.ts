import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;
  let leaderboardService: { rolloverWeeklyLeagues: jest.Mock };
  let mailService: { sendDeletionRequestEmail: jest.Mock };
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
      findMany: jest.Mock;
    };
    userLessonProgress: {
      count: jest.Mock;
      findMany: jest.Mock;
    };
    userAlgorithmProgress: {
      count: jest.Mock;
    };
    timerSolve: {
      count: jest.Mock;
      findMany: jest.Mock;
      groupBy: jest.Mock;
      deleteMany: jest.Mock;
    };
    curriculumSection: {
      findMany: jest.Mock;
    };
    curriculumLesson: {
      count: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    algorithm: {
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      findMany: jest.Mock;
    };
    deletionRequest: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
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
        findMany: jest.fn(),
      },
      userLessonProgress: {
        count: jest.fn(),
        findMany: jest.fn(),
      },
      userAlgorithmProgress: {
        count: jest.fn(),
      },
      timerSolve: {
        count: jest.fn(),
        findMany: jest.fn(),
        groupBy: jest.fn(),
        deleteMany: jest.fn(),
      },
      curriculumSection: {
        findMany: jest.fn(),
      },
      curriculumLesson: {
        count: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      algorithm: {
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
      deletionRequest: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn((cb: (tx: typeof prisma) => unknown) => cb(prisma)),
    };

    leaderboardService = {
      rolloverWeeklyLeagues: jest.fn(),
    };

    mailService = {
      sendDeletionRequestEmail: jest.fn().mockResolvedValue({
        status: 'SENT',
        recipient: 'ops@example.com',
        error: null,
      }),
    };

    service = new AdminService(prisma as never, leaderboardService as never, mailService as never);
  });

  describe('getAnalyticsOverview', () => {
    it('aggregates platform KPIs, top CFOP phases, and 7-day daily series', async () => {
      const fixedNow = new Date('2026-12-06T12:00:00.000Z');
      prisma.user.count
        .mockResolvedValueOnce(120)
        .mockResolvedValueOnce(2)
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
      expect(overview.adminUsers).toBe(2);
      expect(overview.proUsers).toBe(15);
      expect(overview.activeUsers7d).toBe(48);
      expect(prisma.user.count).toHaveBeenNthCalledWith(1, { where: { role: 'USER' } });
      expect(prisma.user.count).toHaveBeenNthCalledWith(2, { where: { role: 'ADMIN' } });
      expect(prisma.user.count).toHaveBeenNthCalledWith(3, {
        where: { role: 'USER', isPro: true },
      });
      expect(prisma.user.aggregate).toHaveBeenCalledWith({
        where: { role: 'USER' },
        _sum: { totalXp: true },
      });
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

  describe('getUserActivity', () => {
    it('throws NotFoundException when target user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.getUserActivity('missing-user', { cubeType: '3x3', range: '30d' })
      ).rejects.toThrow(NotFoundException);
    });

    it('returns solve stats, charts, learning progress, and recent XP transactions', async () => {
      const fixedNow = new Date('2026-12-06T12:00:00.000Z');
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.timerSolve.findMany.mockResolvedValue([
        {
          id: 's-6',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 11200,
          effectiveTimeMs: null,
          penalty: 'DNF',
          scramble: "R U R' U'",
          isPb: false,
          solvedAt: new Date('2026-12-06T11:00:00.000Z'),
        },
        {
          id: 's-5',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 9500,
          effectiveTimeMs: 9500,
          penalty: 'NONE',
          scramble: 'F R U R',
          isPb: true,
          solvedAt: new Date('2026-12-06T10:00:00.000Z'),
        },
        {
          id: 's-4',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 10500,
          effectiveTimeMs: 12500,
          penalty: 'PLUS_2',
          scramble: 'U2 D2 L2',
          isPb: false,
          solvedAt: new Date('2026-12-06T09:00:00.000Z'),
        },
        {
          id: 's-3',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 14000,
          effectiveTimeMs: 14000,
          penalty: 'NONE',
          scramble: 'B2 R2 U',
          isPb: false,
          solvedAt: new Date('2026-12-06T08:00:00.000Z'),
        },
        {
          id: 's-2',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 16000,
          effectiveTimeMs: 16000,
          penalty: 'NONE',
          scramble: 'L U F',
          isPb: false,
          solvedAt: new Date('2026-12-06T07:00:00.000Z'),
        },
        {
          id: 's-1',
          cubeType: 'CUBE_3X3',
          rawTimeMs: 21000,
          effectiveTimeMs: 21000,
          penalty: 'NONE',
          scramble: 'D R F',
          isPb: false,
          solvedAt: new Date('2026-12-06T06:00:00.000Z'),
        },
      ]);
      prisma.timerSolve.groupBy.mockResolvedValue([
        { cubeType: 'CUBE_3X3', _count: { _all: 6 }, _min: { effectiveTimeMs: 9500 } },
        { cubeType: 'CUBE_2X2', _count: { _all: 2 }, _min: { effectiveTimeMs: 3200 } },
      ]);
      prisma.userLessonProgress.count.mockResolvedValue(4);
      prisma.curriculumLesson.count.mockResolvedValue(125);
      prisma.userAlgorithmProgress.count.mockResolvedValue(3);
      prisma.algorithm.count.mockResolvedValue(78);
      prisma.curriculumSection.findMany.mockResolvedValue([
        {
          sectionNum: 1,
          phaseCode: 'CROSS',
          title: 'White Cross',
          units: [
            {
              lessons: [{ _count: { progress: 1 } }, { _count: { progress: 0 } }],
            },
          ],
        },
      ]);
      prisma.userLessonProgress.findMany.mockResolvedValue([
        {
          lessonId: 'l-1',
          completed: true,
          bestScore: 100,
          attempts: 1,
          completedAt: new Date('2026-12-05T12:00:00.000Z'),
          lesson: { title: 'Cross Basics', sectionNum: 1, unitNum: 1 },
        },
      ]);
      prisma.xpTransaction.findMany.mockResolvedValue([
        {
          id: 'xp-1',
          amount: 40,
          source: 'TIMER_PB',
          referenceId: 's-5',
          createdAt: new Date('2026-12-06T10:00:00.000Z'),
        },
      ]);

      const activity = await service.getUserActivity(
        'user-1',
        { cubeType: '3x3', range: '30d' },
        fixedNow
      );

      expect(activity.user.id).toBe('user-1');
      expect(activity.filter).toEqual({ cubeType: '3x3', range: '30d' });
      expect(activity.solveSummary).toEqual({
        totalSolves: 6,
        validSolves: 5,
        dnfCount: 1,
        pbMs: 9500,
        meanMs: 14600,
        ao5Ms: 14167,
        ao12Ms: null,
      });
      expect(activity.cubeBreakdown).toEqual([
        { cubeType: '2x2', count: 2, pbMs: 3200 },
        { cubeType: '3x3', count: 6, pbMs: 9500 },
        { cubeType: '4x4', count: 0, pbMs: null },
        { cubeType: '5x5', count: 0, pbMs: null },
      ]);
      // Chronological oldest -> newest, valid solves only (5 solves)
      expect(activity.solveTrend).toHaveLength(5);
      expect(activity.solveTrend[0]).toEqual({
        index: 1,
        timeSec: 21,
        timeMs: 21000,
        solvedAt: '2026-12-06T06:00:00.000Z',
        isPb: false,
      });
      expect(activity.solveTrend[4]).toEqual({
        index: 5,
        timeSec: 9.5,
        timeMs: 9500,
        solvedAt: '2026-12-06T10:00:00.000Z',
        isPb: true,
      });
      expect(activity.solveDistribution).toEqual([
        { bucket: '<10s', count: 1 },
        { bucket: '10-15s', count: 2 },
        { bucket: '15-20s', count: 1 },
        { bucket: '20-30s', count: 1 },
        { bucket: '30-60s', count: 0 },
        { bucket: '60s+', count: 0 },
      ]);
      expect(activity.recentSolves).toHaveLength(6);
      expect(activity.recentSolves[0]?.penalty).toBe('DNF');
      expect(activity.recentSolves[2]?.penalty).toBe('+2');
      expect(activity.learningSummary).toEqual({
        completedLessonsCount: 4,
        totalLessonsCount: 125,
        masteredAlgorithmsCount: 3,
        totalAlgorithmsCount: 78,
      });
      expect(activity.sectionProgress).toEqual([
        { sectionNum: 1, phaseCode: 'CROSS', title: 'White Cross', completed: 1, total: 2 },
      ]);
      expect(activity.recentLessons).toEqual([
        {
          lessonId: 'l-1',
          title: 'Cross Basics',
          sectionNum: 1,
          unitNum: 1,
          completed: true,
          bestScore: 100,
          attempts: 1,
          completedAt: '2026-12-05T12:00:00.000Z',
        },
      ]);
      expect(activity.recentXpTransactions).toEqual([
        {
          id: 'xp-1',
          amount: 40,
          source: 'TIMER_PB',
          referenceId: 's-5',
          createdAt: '2026-12-06T10:00:00.000Z',
        },
      ]);
    });
  });

  describe('deleteUserSolve', () => {
    it('deletes a solve belonging to the target user', async () => {
      prisma.timerSolve.deleteMany.mockResolvedValue({ count: 1 });

      const result = await service.deleteUserSolve('user-1', 'solve-99');

      expect(prisma.timerSolve.deleteMany).toHaveBeenCalledWith({
        where: { id: 'solve-99', userId: 'user-1' },
      });
      expect(result).toEqual({ deleted: true, solveId: 'solve-99' });
    });

    it('throws NotFoundException when solve does not exist for target user', async () => {
      prisma.timerSolve.deleteMany.mockResolvedValue({ count: 0 });

      await expect(service.deleteUserSolve('user-1', 'missing-solve')).rejects.toThrow(
        NotFoundException
      );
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
