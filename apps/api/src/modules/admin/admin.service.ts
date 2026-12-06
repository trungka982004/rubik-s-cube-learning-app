import {
  type AdminAchievementInput,
  type AdminAchievementPatchInput,
  type AdminAlgorithmInput,
  type AdminAlgorithmPatchInput,
  type AdminCreateDeletionRequestDto,
  type AdminDailyQuestInput,
  type AdminDailyQuestPatchInput,
  type AdminGrantUserResourcesDto,
  type AdminLessonInput,
  type AdminLessonPatchInput,
  type AdminResolveDeletionRequestDto,
  type AdminSectionInput,
  type AdminSectionPatchInput,
  type AdminShopItemInput,
  type AdminShopItemPatchInput,
  type AdminUnitInput,
  type AdminUnitPatchInput,
  type AdminUpdateUserRoleDto,
  type AdminUpdateUserStatusDto,
  type AdminUsersQueryDto,
  type AlgorithmCategory,
  type DeletionRequestStatus,
  MAX_HEARTS,
  type WCACubeType,
  WCA_CUBE_TYPES,
  calculateSessionStats,
  getLevelFromXP,
} from '@cubilingo/shared';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Algorithm, DailyQuest, Prisma, User } from '@prisma/client';
import {
  CUBE_TYPE_TO_PRISMA,
  DIFFICULTY_TO_PRISMA,
  PRISMA_TO_CUBE_TYPE,
  PRISMA_TO_DIFFICULTY,
  PRISMA_TO_PENALTY,
} from '../../common/mappers/enum.mappers';
import { PrismaService } from '../../prisma/prisma.service';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { MailService } from './mail.service';

const DAY_MS = 86_400_000;

function toUtcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseUtcDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function toAdminUserSummary(user: User) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    isPro: user.isPro,
    isBanned: user.isBanned,
    bannedAt: user.bannedAt?.toISOString() ?? null,
    level: user.level,
    totalXp: user.totalXp,
    gems: user.gems,
    hearts: user.hearts,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    leagueTier: user.leagueTier,
    onboardingCompleted: user.onboardingCompleted,
    lastActiveDate: user.lastActiveDate?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

function toAdminAlgorithm(algo: Algorithm) {
  return {
    id: algo.id,
    name: algo.name,
    category: algo.category,
    subcategory: algo.subcategory,
    movesCount: algo.movesCount,
    notation: algo.notation,
    triggers: algo.triggers,
    recognition: algo.recognition,
    difficulty: PRISMA_TO_DIFFICULTY[algo.difficulty],
    cubeSituationKey: algo.cubeSituationKey,
    sortOrder: algo.sortOrder,
  };
}

function toAdminDailyQuest(quest: DailyQuest) {
  return {
    id: quest.id,
    date: toUtcDayKey(quest.date),
    code: quest.code,
    title: quest.title,
    targetValue: quest.targetValue,
    xpReward: quest.xpReward,
    gemReward: quest.gemReward,
  };
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly leaderboardService: LeaderboardService,
    private readonly mailService: MailService
  ) {}

  // ─── Analytics Overview ────────────────────────────────────────────

  async getAnalyticsOverview(now: Date = new Date()) {
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const sevenDaysStart = new Date(todayUtc.getTime() - 6 * DAY_MS);
    const activeSince = new Date(now.getTime() - 7 * DAY_MS);

    const [
      totalUsers,
      adminUsers,
      proUsers,
      activeUsers7d,
      totalLessonsCompleted,
      totalSolves,
      xpAgg,
      sectionsWithProgress,
      recentSignups,
      recentSolves,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'USER' } }),
      this.prisma.user.count({ where: { role: 'ADMIN' } }),
      this.prisma.user.count({ where: { role: 'USER', isPro: true } }),
      this.prisma.user.count({ where: { role: 'USER', lastActiveDate: { gte: activeSince } } }),
      this.prisma.userLessonProgress.count({ where: { completed: true } }),
      this.prisma.timerSolve.count(),
      this.prisma.user.aggregate({ where: { role: 'USER' }, _sum: { totalXp: true } }),
      this.prisma.curriculumSection.findMany({
        select: {
          sectionNum: true,
          phaseCode: true,
          phaseName: true,
          units: {
            select: {
              lessons: {
                select: {
                  _count: {
                    select: {
                      progress: { where: { completed: true } },
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { sectionNum: 'asc' },
      }),
      this.prisma.user.findMany({
        where: { role: 'USER', createdAt: { gte: sevenDaysStart } },
        select: { createdAt: true },
      }),
      this.prisma.timerSolve.findMany({
        where: { solvedAt: { gte: sevenDaysStart } },
        select: { solvedAt: true },
      }),
    ]);

    const topCfopPhases = sectionsWithProgress
      .map((section) => {
        let completedLessons = 0;
        for (const unit of section.units) {
          for (const lesson of unit.lessons) {
            completedLessons += lesson._count.progress;
          }
        }
        return {
          sectionNum: section.sectionNum,
          phaseCode: section.phaseCode,
          phaseName: section.phaseName,
          completedLessons,
        };
      })
      .sort((a, b) => b.completedLessons - a.completedLessons);

    const signupCounts = new Map<string, number>();
    for (const row of recentSignups) {
      const key = toUtcDayKey(row.createdAt);
      signupCounts.set(key, (signupCounts.get(key) ?? 0) + 1);
    }

    const solveCounts = new Map<string, number>();
    for (const row of recentSolves) {
      const key = toUtcDayKey(row.solvedAt);
      solveCounts.set(key, (solveCounts.get(key) ?? 0) + 1);
    }

    const dailySeries = Array.from({ length: 7 }, (_, idx) => {
      const day = new Date(sevenDaysStart.getTime() + idx * DAY_MS);
      const date = toUtcDayKey(day);
      return {
        date,
        signups: signupCounts.get(date) ?? 0,
        solves: solveCounts.get(date) ?? 0,
      };
    });

    return {
      totalUsers,
      adminUsers,
      proUsers,
      activeUsers7d,
      totalLessonsCompleted,
      totalSolves,
      totalXp: xpAgg._sum.totalXp ?? 0,
      topCfopPhases,
      dailySeries,
    };
  }

  // ─── User Management ───────────────────────────────────────────────

  async listUsers(query: AdminUsersQueryDto) {
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.isPro !== undefined ? { isPro: query.isPro } : {}),
      ...(query.isBanned !== undefined ? { isBanned: query.isBanned } : {}),
      ...(query.search
        ? {
            OR: [
              { email: { contains: query.search, mode: 'insensitive' } },
              { username: { contains: query.search, mode: 'insensitive' } },
              { displayName: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      items: users.map(toAdminUserSummary),
      total,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async getUserActivity(
    targetUserId: string,
    query: { cubeType: WCACubeType; range: '7d' | '30d' | 'all' },
    now: Date = new Date()
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) {
      throw new NotFoundException(`User "${targetUserId}" not found`);
    }

    const prismaCubeType = CUBE_TYPE_TO_PRISMA[query.cubeType];
    const since =
      query.range === '7d'
        ? new Date(now.getTime() - 7 * DAY_MS)
        : query.range === '30d'
          ? new Date(now.getTime() - 30 * DAY_MS)
          : null;

    const [
      filteredSolves,
      cubeGroups,
      completedLessonsCount,
      totalLessonsCount,
      masteredAlgorithmsCount,
      totalAlgorithmsCount,
      sections,
      recentLessonRows,
      recentXpRows,
    ] = await Promise.all([
      this.prisma.timerSolve.findMany({
        where: {
          userId: targetUserId,
          cubeType: prismaCubeType,
          ...(since ? { solvedAt: { gte: since } } : {}),
        },
        orderBy: [{ solvedAt: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.timerSolve.groupBy({
        by: ['cubeType'],
        where: { userId: targetUserId },
        _count: { _all: true },
        _min: { effectiveTimeMs: true },
      }),
      this.prisma.userLessonProgress.count({
        where: { userId: targetUserId, completed: true },
      }),
      this.prisma.curriculumLesson.count(),
      this.prisma.userAlgorithmProgress.count({
        where: { userId: targetUserId, isMastered: true },
      }),
      this.prisma.algorithm.count(),
      this.prisma.curriculumSection.findMany({
        select: {
          sectionNum: true,
          phaseCode: true,
          title: true,
          units: {
            select: {
              lessons: {
                select: {
                  _count: {
                    select: {
                      progress: { where: { userId: targetUserId, completed: true } },
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { sectionNum: 'asc' },
      }),
      this.prisma.userLessonProgress.findMany({
        where: { userId: targetUserId },
        include: {
          lesson: {
            select: {
              title: true,
              sectionNum: true,
              unitNum: true,
            },
          },
        },
        orderBy: [{ completedAt: 'desc' }, { updatedAt: 'desc' }],
        take: 15,
      }),
      this.prisma.xpTransaction.findMany({
        where: { userId: targetUserId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    const sessionStats = calculateSessionStats(
      filteredSolves.map((s) => ({
        timeMs: s.rawTimeMs,
        penalty: PRISMA_TO_PENALTY[s.penalty],
      }))
    );

    const solveSummary = {
      totalSolves: sessionStats.count,
      validSolves: sessionStats.validCount,
      dnfCount: sessionStats.dnfCount,
      pbMs: sessionStats.bestMs,
      meanMs: sessionStats.meanMs,
      ao5Ms: sessionStats.ao5Ms,
      ao12Ms: sessionStats.ao12Ms,
    };

    const cubeGroupMap = new Map(
      cubeGroups.map((row) => [
        PRISMA_TO_CUBE_TYPE[row.cubeType],
        { count: row._count._all, pbMs: row._min.effectiveTimeMs ?? null },
      ])
    );

    const cubeBreakdown = WCA_CUBE_TYPES.map((cubeType) => {
      const entry = cubeGroupMap.get(cubeType);
      return {
        cubeType,
        count: entry?.count ?? 0,
        pbMs: entry?.pbMs ?? null,
      };
    });

    const validSolvesNewestFirst = filteredSolves.filter(
      (s): s is typeof s & { effectiveTimeMs: number } => s.effectiveTimeMs !== null
    );

    const solveTrend = validSolvesNewestFirst
      .slice(0, 30)
      .reverse()
      .map((solve, idx) => ({
        index: idx + 1,
        timeSec: Math.round((solve.effectiveTimeMs / 1000) * 100) / 100,
        timeMs: solve.effectiveTimeMs,
        solvedAt: solve.solvedAt.toISOString(),
        isPb: solve.isPb,
      }));

    const distributionDefs = [
      { bucket: '<10s', min: 0, max: 10_000 },
      { bucket: '10-15s', min: 10_000, max: 15_000 },
      { bucket: '15-20s', min: 15_000, max: 20_000 },
      { bucket: '20-30s', min: 20_000, max: 30_000 },
      { bucket: '30-60s', min: 30_000, max: 60_000 },
      { bucket: '60s+', min: 60_000, max: Number.POSITIVE_INFINITY },
    ];

    const solveDistribution = distributionDefs.map((def) => ({
      bucket: def.bucket,
      count: validSolvesNewestFirst.filter(
        (s) => s.effectiveTimeMs >= def.min && s.effectiveTimeMs < def.max
      ).length,
    }));

    const recentSolves = filteredSolves.slice(0, 30).map((solve) => ({
      id: solve.id,
      cubeType: PRISMA_TO_CUBE_TYPE[solve.cubeType],
      rawTimeMs: solve.rawTimeMs,
      effectiveTimeMs: solve.effectiveTimeMs,
      penalty: PRISMA_TO_PENALTY[solve.penalty],
      scramble: solve.scramble,
      isPb: solve.isPb,
      solvedAt: solve.solvedAt.toISOString(),
    }));

    const sectionProgress = sections.map((section) => {
      let total = 0;
      let completed = 0;
      for (const unit of section.units) {
        for (const lesson of unit.lessons) {
          total += 1;
          if (lesson._count.progress > 0) {
            completed += 1;
          }
        }
      }
      return {
        sectionNum: section.sectionNum,
        phaseCode: section.phaseCode,
        title: section.title,
        completed,
        total,
      };
    });

    const recentLessons = recentLessonRows.map((row) => ({
      lessonId: row.lessonId,
      title: row.lesson.title,
      sectionNum: row.lesson.sectionNum,
      unitNum: row.lesson.unitNum,
      completed: row.completed,
      bestScore: row.bestScore,
      attempts: row.attempts,
      completedAt: row.completedAt?.toISOString() ?? null,
    }));

    const recentXpTransactions = recentXpRows.map((tx) => ({
      id: tx.id,
      amount: tx.amount,
      source: tx.source,
      referenceId: tx.referenceId,
      createdAt: tx.createdAt.toISOString(),
    }));

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        isPro: user.isPro,
        isBanned: user.isBanned,
        bannedAt: user.bannedAt?.toISOString() ?? null,
        level: user.level,
        totalXp: user.totalXp,
        gems: user.gems,
        hearts: user.hearts,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        leagueTier: user.leagueTier,
        createdAt: user.createdAt.toISOString(),
        lastActiveDate: user.lastActiveDate?.toISOString() ?? null,
      },
      filter: {
        cubeType: query.cubeType,
        range: query.range,
      },
      solveSummary,
      cubeBreakdown,
      solveTrend,
      solveDistribution,
      recentSolves,
      learningSummary: {
        completedLessonsCount,
        totalLessonsCount,
        masteredAlgorithmsCount,
        totalAlgorithmsCount,
      },
      sectionProgress,
      recentLessons,
      recentXpTransactions,
    };
  }

  async deleteUserSolve(targetUserId: string, solveId: string) {
    const deleted = await this.prisma.timerSolve.deleteMany({
      where: { id: solveId, userId: targetUserId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException(`Solve "${solveId}" not found for user "${targetUserId}"`);
    }

    return { deleted: true, solveId };
  }

  async updateUserRole(adminUserId: string, targetUserId: string, dto: AdminUpdateUserRoleDto) {
    if (adminUserId === targetUserId && dto.role === 'USER') {
      throw new BadRequestException('Cannot demote your own admin account');
    }

    const existing = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!existing) {
      throw new NotFoundException(`User "${targetUserId}" not found`);
    }

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: dto.role },
    });

    return { user: toAdminUserSummary(updated) };
  }

  async updateUserStatus(adminUserId: string, targetUserId: string, dto: AdminUpdateUserStatusDto) {
    if (adminUserId === targetUserId && dto.isBanned === true) {
      throw new BadRequestException('Cannot ban your own admin account');
    }

    const existing = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!existing) {
      throw new NotFoundException(`User "${targetUserId}" not found`);
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const data: Prisma.UserUpdateInput = {
        ...(dto.isPro !== undefined ? { isPro: dto.isPro } : {}),
        ...(dto.isBanned !== undefined
          ? {
              isBanned: dto.isBanned,
              bannedAt: dto.isBanned ? now : null,
            }
          : {}),
      };

      const user = await tx.user.update({
        where: { id: targetUserId },
        data,
      });

      if (dto.isBanned === true) {
        await tx.refreshToken.updateMany({
          where: { userId: targetUserId, revokedAt: null },
          data: { revokedAt: now },
        });
      }

      return user;
    });

    return { user: toAdminUserSummary(updated) };
  }

  async grantUserResources(
    adminUserId: string,
    targetUserId: string,
    dto: AdminGrantUserResourcesDto
  ) {
    const now = new Date();

    const updated = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: targetUserId } });
      if (!user) {
        throw new NotFoundException(`User "${targetUserId}" not found`);
      }

      const nextXp = Math.max(0, user.totalXp + dto.xpDelta);
      const nextLevel = getLevelFromXP(nextXp);
      const nextGems = Math.max(0, user.gems + dto.gemsDelta);
      const nextHearts = Math.max(0, Math.min(MAX_HEARTS, user.hearts + dto.heartsDelta));

      const saved = await tx.user.update({
        where: { id: targetUserId },
        data: {
          totalXp: nextXp,
          level: nextLevel,
          gems: nextGems,
          hearts: nextHearts,
          ...(dto.heartsDelta !== 0 ? { heartsUpdatedAt: now } : {}),
        },
      });

      if (dto.xpDelta !== 0) {
        await tx.xpTransaction.create({
          data: {
            userId: targetUserId,
            amount: dto.xpDelta,
            source: 'ADMIN_GRANT',
            referenceId: `${adminUserId}:${dto.reason}`,
          },
        });
      }

      return saved;
    });

    return {
      user: toAdminUserSummary(updated),
      granted: {
        xpDelta: dto.xpDelta,
        gemsDelta: dto.gemsDelta,
        heartsDelta: dto.heartsDelta,
        reason: dto.reason,
      },
    };
  }

  // ─── Curriculum CRUD: Sections ─────────────────────────────────────

  async listSections() {
    const items = await this.prisma.curriculumSection.findMany({
      orderBy: { sectionNum: 'asc' },
      include: {
        _count: { select: { units: true } },
      },
    });
    return { items };
  }

  async createSection(dto: AdminSectionInput) {
    return this.prisma.curriculumSection.create({ data: dto });
  }

  async updateSection(id: string, dto: AdminSectionPatchInput) {
    return this.prisma.curriculumSection.update({
      where: { id },
      data: dto,
    });
  }

  async deleteSection(id: string) {
    await this.prisma.curriculumSection.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Curriculum CRUD: Units ────────────────────────────────────────

  async listUnits(sectionId?: string) {
    const items = await this.prisma.curriculumUnit.findMany({
      where: sectionId ? { sectionId } : undefined,
      orderBy: [{ sectionNum: 'asc' }, { unitNum: 'asc' }],
      include: {
        _count: { select: { lessons: true } },
      },
    });
    return { items };
  }

  async createUnit(dto: AdminUnitInput) {
    return this.prisma.curriculumUnit.create({
      data: {
        id: dto.id,
        sectionId: dto.sectionId,
        sectionNum: dto.sectionNum,
        unitNum: dto.unitNum,
        phaseCode: dto.phaseCode,
        phaseName: dto.phaseName,
        title: dto.title,
        description: dto.description,
        accentColor: dto.accentColor,
        bevelColor: dto.bevelColor,
        bgColor: dto.bgColor,
        guideSummary: dto.guideSummary,
        guideTips: dto.guideTips as Prisma.InputJsonValue,
        coreFormulas: dto.coreFormulas as Prisma.InputJsonValue,
      },
    });
  }

  async updateUnit(id: string, dto: AdminUnitPatchInput) {
    const data: Prisma.CurriculumUnitUncheckedUpdateInput = {
      ...(dto.sectionId !== undefined ? { sectionId: dto.sectionId } : {}),
      ...(dto.sectionNum !== undefined ? { sectionNum: dto.sectionNum } : {}),
      ...(dto.unitNum !== undefined ? { unitNum: dto.unitNum } : {}),
      ...(dto.phaseCode !== undefined ? { phaseCode: dto.phaseCode } : {}),
      ...(dto.phaseName !== undefined ? { phaseName: dto.phaseName } : {}),
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.accentColor !== undefined ? { accentColor: dto.accentColor } : {}),
      ...(dto.bevelColor !== undefined ? { bevelColor: dto.bevelColor } : {}),
      ...(dto.bgColor !== undefined ? { bgColor: dto.bgColor } : {}),
      ...(dto.guideSummary !== undefined ? { guideSummary: dto.guideSummary } : {}),
      ...(dto.guideTips !== undefined ? { guideTips: dto.guideTips as Prisma.InputJsonValue } : {}),
      ...(dto.coreFormulas !== undefined
        ? { coreFormulas: dto.coreFormulas as Prisma.InputJsonValue }
        : {}),
    };

    return this.prisma.curriculumUnit.update({
      where: { id },
      data,
    });
  }

  async deleteUnit(id: string) {
    await this.prisma.curriculumUnit.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Curriculum CRUD: Lessons ──────────────────────────────────────

  async listLessons(unitId?: string) {
    const items = await this.prisma.curriculumLesson.findMany({
      where: unitId ? { unitId } : undefined,
      orderBy: { globalOrder: 'asc' },
    });
    return { items };
  }

  async createLesson(dto: AdminLessonInput) {
    if (dto.correctAnswer < 0 || dto.correctAnswer >= dto.options.length) {
      throw new BadRequestException('correctAnswer must be less than options.length');
    }

    return this.prisma.curriculumLesson.create({
      data: {
        id: dto.id,
        unitId: dto.unitId,
        sectionNum: dto.sectionNum,
        unitNum: dto.unitNum,
        lessonNum: dto.lessonNum,
        globalOrder: dto.globalOrder,
        nodeType: dto.nodeType,
        title: dto.title,
        subtitle: dto.subtitle,
        question: dto.question,
        notation: dto.notation ?? null,
        options: dto.options as Prisma.InputJsonValue,
        correctAnswer: dto.correctAnswer,
        explanation: dto.explanation,
        xpReward: dto.xpReward,
        gemReward: dto.gemReward,
        cubeSituationKey: dto.cubeSituationKey ?? null,
      },
    });
  }

  async updateLesson(id: string, dto: AdminLessonPatchInput) {
    const existing = await this.prisma.curriculumLesson.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Lesson "${id}" not found`);
    }

    const existingOptions = Array.isArray(existing.options) ? existing.options : [];
    const effectiveOptions = dto.options ?? existingOptions;
    const effectiveCorrectAnswer = dto.correctAnswer ?? existing.correctAnswer;

    if (effectiveCorrectAnswer < 0 || effectiveCorrectAnswer >= effectiveOptions.length) {
      throw new BadRequestException('correctAnswer must be less than options.length');
    }

    const data: Prisma.CurriculumLessonUncheckedUpdateInput = {
      ...(dto.unitId !== undefined ? { unitId: dto.unitId } : {}),
      ...(dto.sectionNum !== undefined ? { sectionNum: dto.sectionNum } : {}),
      ...(dto.unitNum !== undefined ? { unitNum: dto.unitNum } : {}),
      ...(dto.lessonNum !== undefined ? { lessonNum: dto.lessonNum } : {}),
      ...(dto.globalOrder !== undefined ? { globalOrder: dto.globalOrder } : {}),
      ...(dto.nodeType !== undefined ? { nodeType: dto.nodeType } : {}),
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.subtitle !== undefined ? { subtitle: dto.subtitle } : {}),
      ...(dto.question !== undefined ? { question: dto.question } : {}),
      ...(dto.notation !== undefined ? { notation: dto.notation } : {}),
      ...(dto.options !== undefined ? { options: dto.options as Prisma.InputJsonValue } : {}),
      ...(dto.correctAnswer !== undefined ? { correctAnswer: dto.correctAnswer } : {}),
      ...(dto.explanation !== undefined ? { explanation: dto.explanation } : {}),
      ...(dto.xpReward !== undefined ? { xpReward: dto.xpReward } : {}),
      ...(dto.gemReward !== undefined ? { gemReward: dto.gemReward } : {}),
      ...(dto.cubeSituationKey !== undefined ? { cubeSituationKey: dto.cubeSituationKey } : {}),
    };

    return this.prisma.curriculumLesson.update({
      where: { id },
      data,
    });
  }

  async deleteLesson(id: string) {
    await this.prisma.curriculumLesson.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Content CRUD: Algorithms ──────────────────────────────────────

  async listAlgorithms(category?: AlgorithmCategory) {
    const rows = await this.prisma.algorithm.findMany({
      where: category ? { category } : undefined,
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    });
    return { items: rows.map(toAdminAlgorithm) };
  }

  async createAlgorithm(dto: AdminAlgorithmInput) {
    const created = await this.prisma.algorithm.create({
      data: {
        id: dto.id,
        name: dto.name,
        category: dto.category,
        subcategory: dto.subcategory ?? null,
        movesCount: dto.movesCount,
        notation: dto.notation,
        triggers: dto.triggers,
        recognition: dto.recognition,
        difficulty: DIFFICULTY_TO_PRISMA[dto.difficulty],
        cubeSituationKey: dto.cubeSituationKey ?? null,
        sortOrder: dto.sortOrder,
      },
    });
    return toAdminAlgorithm(created);
  }

  async updateAlgorithm(id: string, dto: AdminAlgorithmPatchInput) {
    const data: Prisma.AlgorithmUpdateInput = {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.subcategory !== undefined ? { subcategory: dto.subcategory } : {}),
      ...(dto.movesCount !== undefined ? { movesCount: dto.movesCount } : {}),
      ...(dto.notation !== undefined ? { notation: dto.notation } : {}),
      ...(dto.triggers !== undefined ? { triggers: dto.triggers } : {}),
      ...(dto.recognition !== undefined ? { recognition: dto.recognition } : {}),
      ...(dto.difficulty !== undefined ? { difficulty: DIFFICULTY_TO_PRISMA[dto.difficulty] } : {}),
      ...(dto.cubeSituationKey !== undefined ? { cubeSituationKey: dto.cubeSituationKey } : {}),
      ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
    };

    const updated = await this.prisma.algorithm.update({
      where: { id },
      data,
    });
    return toAdminAlgorithm(updated);
  }

  async deleteAlgorithm(id: string) {
    await this.prisma.algorithm.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Content CRUD: Shop Items ──────────────────────────────────────

  async listShopItems() {
    const items = await this.prisma.shopItem.findMany({
      orderBy: { id: 'asc' },
    });
    return { items };
  }

  async createShopItem(dto: AdminShopItemInput) {
    return this.prisma.shopItem.create({ data: dto });
  }

  async updateShopItem(id: string, dto: AdminShopItemPatchInput) {
    return this.prisma.shopItem.update({
      where: { id },
      data: dto,
    });
  }

  async deleteShopItem(id: string) {
    await this.prisma.shopItem.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Content CRUD: Achievements ────────────────────────────────────

  async listAchievements() {
    const items = await this.prisma.achievement.findMany({
      orderBy: { id: 'asc' },
    });
    return { items };
  }

  async createAchievement(dto: AdminAchievementInput) {
    return this.prisma.achievement.create({ data: dto });
  }

  async updateAchievement(id: string, dto: AdminAchievementPatchInput) {
    return this.prisma.achievement.update({
      where: { id },
      data: dto,
    });
  }

  async deleteAchievement(id: string) {
    await this.prisma.achievement.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Content CRUD: Daily Quests ────────────────────────────────────

  async listDailyQuests() {
    const rows = await this.prisma.dailyQuest.findMany({
      orderBy: [{ date: 'desc' }, { code: 'asc' }],
    });
    return { items: rows.map(toAdminDailyQuest) };
  }

  async createDailyQuest(dto: AdminDailyQuestInput) {
    const created = await this.prisma.dailyQuest.create({
      data: {
        date: parseUtcDate(dto.date),
        code: dto.code,
        title: dto.title,
        targetValue: dto.targetValue,
        xpReward: dto.xpReward,
        gemReward: dto.gemReward,
      },
    });
    return toAdminDailyQuest(created);
  }

  async updateDailyQuest(id: string, dto: AdminDailyQuestPatchInput) {
    const data: Prisma.DailyQuestUpdateInput = {
      ...(dto.date !== undefined ? { date: parseUtcDate(dto.date) } : {}),
      ...(dto.code !== undefined ? { code: dto.code } : {}),
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.targetValue !== undefined ? { targetValue: dto.targetValue } : {}),
      ...(dto.xpReward !== undefined ? { xpReward: dto.xpReward } : {}),
      ...(dto.gemReward !== undefined ? { gemReward: dto.gemReward } : {}),
    };

    const updated = await this.prisma.dailyQuest.update({
      where: { id },
      data,
    });
    return toAdminDailyQuest(updated);
  }

  async deleteDailyQuest(id: string) {
    await this.prisma.dailyQuest.delete({ where: { id } });
    return { deleted: true, id };
  }

  // ─── Leaderboard Rollover ──────────────────────────────────────────

  async rolloverWeeklyLeagues() {
    return this.leaderboardService.rolloverWeeklyLeagues();
  }

  // ─── Deletion Requests (Audit Queue + Google Gmail Notification) ──

  async listDeletionRequests(status?: DeletionRequestStatus) {
    const items = await this.prisma.deletionRequest.findMany({
      ...(status ? { where: { status } } : {}),
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return {
      items: items.map((item) => ({
        ...item,
        resolvedAt: item.resolvedAt?.toISOString() ?? null,
        createdAt: item.createdAt.toISOString(),
      })),
    };
  }

  async createDeletionRequest(
    adminUserId: string,
    adminEmail: string,
    targetUserId: string,
    dto: AdminCreateDeletionRequestDto
  ) {
    if (adminUserId === targetUserId) {
      throw new BadRequestException('Không thể tạo yêu cầu xóa tài khoản của chính bạn');
    }

    const target = await this.prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, email: true, username: true },
    });
    if (!target) {
      throw new NotFoundException('User not found');
    }

    const sqlCommand = `DELETE FROM "User" WHERE id = '${target.id}';`;

    const created = await this.prisma.$transaction(async (tx) => {
      if (dto.banImmediately) {
        await tx.user.update({
          where: { id: target.id },
          data: { isBanned: true, bannedAt: new Date() },
        });
        await tx.refreshToken.updateMany({
          where: { userId: target.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return tx.deletionRequest.create({
        data: {
          targetUserId: target.id,
          targetEmail: target.email,
          targetUsername: target.username,
          requestedById: adminUserId,
          requestedByEmail: adminEmail,
          reason: dto.reason,
          sqlCommand,
        },
      });
    });

    const emailResult = await this.mailService.sendDeletionRequestEmail({
      requestId: created.id,
      targetUserId: target.id,
      targetEmail: target.email,
      targetUsername: target.username,
      requestedByEmail: adminEmail,
      reason: dto.reason,
      sqlCommand,
      bannedImmediately: dto.banImmediately,
    });

    const updated = await this.prisma.deletionRequest.update({
      where: { id: created.id },
      data: {
        emailStatus: emailResult.status,
        emailRecipient: emailResult.recipient,
        emailError: emailResult.error,
      },
    });

    return {
      request: {
        ...updated,
        resolvedAt: updated.resolvedAt?.toISOString() ?? null,
        createdAt: updated.createdAt.toISOString(),
      },
    };
  }

  async resolveDeletionRequest(id: string, dto: AdminResolveDeletionRequestDto) {
    const existing = await this.prisma.deletionRequest.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Deletion request not found');
    }

    const updated = await this.prisma.deletionRequest.update({
      where: { id },
      data: {
        status: dto.status,
        resolutionNote: dto.resolutionNote ?? null,
        resolvedAt: new Date(),
      },
    });

    return {
      request: {
        ...updated,
        resolvedAt: updated.resolvedAt?.toISOString() ?? null,
        createdAt: updated.createdAt.toISOString(),
      },
    };
  }
}
