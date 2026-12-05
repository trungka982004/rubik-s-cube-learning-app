import type { RecordDrillDto, ToggleMasteryDto } from '@cubilingo/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { Prisma } from '@prisma/client';
import {
  type AlgorithmMasteredEvent,
  DOMAIN_EVENTS,
  type XpEarnedEvent,
} from '../../common/events/domain.events';
import { DIFFICULTY_TO_PRISMA, PRISMA_TO_DIFFICULTY } from '../../common/mappers/enum.mappers';
import { awardUserActivity } from '../../common/utils/xp-ledger.util';
import { PrismaService } from '../../prisma/prisma.service';
import type { ListAlgorithmsQueryDto } from './algorithms.dto';

const ALGO_MASTERY_XP = 15;
const ALGO_DRILL_BASE_XP = 5;
const ALGO_DRILL_PB_BONUS_XP = 20;

@Injectable()
export class AlgorithmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async listAlgorithms(query: ListAlgorithmsQueryDto, userId?: string) {
    const where: Prisma.AlgorithmWhereInput = {
      ...(query.category ? { category: query.category } : {}),
      ...(query.difficulty ? { difficulty: DIFFICULTY_TO_PRISMA[query.difficulty] } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { notation: { contains: query.search, mode: 'insensitive' } },
              { recognition: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [allMatching, totalAlgorithms, progressRows] = await Promise.all([
      this.prisma.algorithm.findMany({
        where,
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.algorithm.count(),
      userId
        ? this.prisma.userAlgorithmProgress.findMany({ where: { userId } })
        : Promise.resolve([]),
    ]);

    const progressMap = new Map(progressRows.map((p) => [p.algorithmId, p]));
    const masteredCount = progressRows.filter((p) => p.isMastered).length;

    const enriched = allMatching
      .map((algo) => {
        const prog = progressMap.get(algo.id);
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
          mastered: prog?.isMastered ?? false,
          masteredAt: prog?.masteredAt?.toISOString() ?? null,
          bestTimeMs: prog?.bestTimeMs ?? null,
          drillCount: prog?.drillCount ?? 0,
        };
      })
      .filter((item) => {
        if (query.mastery === 'MASTERED') return item.mastered;
        if (query.mastery === 'LEARNING') return !item.mastered;
        return true;
      });

    const total = enriched.length;
    const start = (query.page - 1) * query.limit;
    const items = enriched.slice(start, start + query.limit);

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      masteredCount,
      totalAlgorithms,
      masteryPercentage:
        totalAlgorithms > 0 ? Math.round((masteredCount / totalAlgorithms) * 100) : 0,
    };
  }

  async toggleMastery(userId: string, algorithmId: string, dto: ToggleMasteryDto) {
    const algo = await this.prisma.algorithm.findUnique({ where: { id: algorithmId } });
    if (!algo) {
      throw new NotFoundException(`Algorithm "${algorithmId}" not found`);
    }

    const now = new Date();

    const txResult = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.userAlgorithmProgress.findUnique({
        where: { userId_algorithmId: { userId, algorithmId } },
      });

      const firstTimeMastered = dto.mastered && !existing?.masteredAt;

      const updated = await tx.userAlgorithmProgress.upsert({
        where: { userId_algorithmId: { userId, algorithmId } },
        update: {
          isMastered: dto.mastered,
          ...(dto.mastered && !existing?.masteredAt ? { masteredAt: now } : {}),
        },
        create: {
          userId,
          algorithmId,
          isMastered: dto.mastered,
          masteredAt: dto.mastered ? now : null,
        },
      });

      if (!firstTimeMastered) {
        return {
          progress: updated,
          xpAwarded: 0,
          totalXp: 0,
          level: 1,
          streak: 0,
          emitMastered: false,
        };
      }

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp: ALGO_MASTERY_XP,
        source: 'ALGO_MASTERY',
        referenceId: algorithmId,
        touchStreak: true,
        now,
      });

      return {
        progress: updated,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        level: reward.level,
        streak: reward.currentStreak,
        emitMastered: true,
      };
    });

    if (txResult.emitMastered) {
      this.eventEmitter.emit(DOMAIN_EVENTS.ALGORITHM_MASTERED, {
        userId,
        algorithmId: algo.id,
        category: algo.category,
        xpAwarded: txResult.xpAwarded,
      } satisfies AlgorithmMasteredEvent);

      this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, {
        userId,
        amount: txResult.xpAwarded,
        totalXp: txResult.totalXp,
        level: txResult.level,
        streak: txResult.streak,
      } satisfies XpEarnedEvent);
    }

    return {
      algorithmId: algo.id,
      mastered: txResult.progress.isMastered,
      masteredAt: txResult.progress.masteredAt?.toISOString() ?? null,
      xpAwarded: txResult.xpAwarded,
    };
  }

  async recordDrill(userId: string, algorithmId: string, dto: RecordDrillDto) {
    const algo = await this.prisma.algorithm.findUnique({ where: { id: algorithmId } });
    if (!algo) {
      throw new NotFoundException(`Algorithm "${algorithmId}" not found`);
    }

    const now = new Date();

    const txResult = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.userAlgorithmProgress.findUnique({
        where: { userId_algorithmId: { userId, algorithmId } },
      });

      const isPb = dto.accurate && (!existing?.bestTimeMs || dto.timeMs < existing.bestTimeMs);
      const nextBestTimeMs = isPb ? dto.timeMs : (existing?.bestTimeMs ?? null);

      const drill = await tx.algorithmDrill.create({
        data: {
          userId,
          algorithmId,
          timeMs: dto.timeMs,
          accurate: dto.accurate,
          isPb,
        },
      });

      const progress = await tx.userAlgorithmProgress.upsert({
        where: { userId_algorithmId: { userId, algorithmId } },
        update: {
          drillCount: { increment: 1 },
          bestTimeMs: nextBestTimeMs,
        },
        create: {
          userId,
          algorithmId,
          drillCount: 1,
          bestTimeMs: nextBestTimeMs,
        },
      });

      const baseXp = ALGO_DRILL_BASE_XP + (isPb ? ALGO_DRILL_PB_BONUS_XP : 0);
      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp,
        source: 'ALGO_DRILL',
        referenceId: drill.id,
        touchStreak: true,
        now,
      });

      return {
        drill,
        progress,
        isPb,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        level: reward.level,
        streak: reward.currentStreak,
      };
    });

    this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, {
      userId,
      amount: txResult.xpAwarded,
      totalXp: txResult.totalXp,
      level: txResult.level,
      streak: txResult.streak,
    } satisfies XpEarnedEvent);

    return {
      drill: {
        id: txResult.drill.id,
        algorithmId: txResult.drill.algorithmId,
        timeMs: txResult.drill.timeMs,
        accurate: txResult.drill.accurate,
        isPb: txResult.isPb,
        createdAt: txResult.drill.createdAt.toISOString(),
      },
      bestTimeMs: txResult.progress.bestTimeMs,
      drillCount: txResult.progress.drillCount,
      xpAwarded: txResult.xpAwarded,
    };
  }
}
