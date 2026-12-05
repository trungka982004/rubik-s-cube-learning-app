import {
  type BatchSyncSolvesDto,
  type CreateSolveDto,
  type SolveStatsQueryDto,
  type UpdateSolvePenaltyDto,
  type WCACubeType,
  calculateSessionStats,
  getEffectiveTimeMs,
} from '@cubilingo/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { CubeType, Prisma, TimerSolve } from '@prisma/client';
import {
  DOMAIN_EVENTS,
  type SolveRecordedEvent,
  type XpEarnedEvent,
} from '../../common/events/domain.events';
import {
  CUBE_TYPE_TO_PRISMA,
  PENALTY_TO_PRISMA,
  PRISMA_TO_CUBE_TYPE,
  PRISMA_TO_PENALTY,
} from '../../common/mappers/enum.mappers';
import { awardUserActivity } from '../../common/utils/xp-ledger.util';
import { PrismaService } from '../../prisma/prisma.service';
import type { ListSolvesQueryDto } from './solves.dto';

const SOLVE_BASE_XP = 15;
const SOLVE_PB_BONUS_XP = 25;

export interface SerializedSolve {
  id: string;
  sessionId: string;
  cubeType: WCACubeType;
  scramble: string;
  rawTimeMs: number;
  timeMs: number;
  effectiveTimeMs: number | null;
  penalty: 'none' | '+2' | 'DNF';
  inspectionUsed: boolean;
  isPb: boolean;
  splits: {
    crossMs: number;
    f2lMs: number;
    ollMs: number;
    pllMs: number;
  } | null;
  clientId: string | null;
  solvedAt: string;
}

function serializeSolve(solve: TimerSolve): SerializedSolve {
  const penalty = PRISMA_TO_PENALTY[solve.penalty];
  const hasSplits =
    solve.crossMs !== null && solve.f2lMs !== null && solve.ollMs !== null && solve.pllMs !== null;

  return {
    id: solve.id,
    sessionId: solve.sessionId,
    cubeType: PRISMA_TO_CUBE_TYPE[solve.cubeType],
    scramble: solve.scramble,
    rawTimeMs: solve.rawTimeMs,
    timeMs: solve.rawTimeMs,
    effectiveTimeMs: solve.effectiveTimeMs,
    penalty,
    inspectionUsed: solve.inspectionUsed,
    isPb: solve.isPb,
    splits: hasSplits
      ? {
          crossMs: solve.crossMs as number,
          f2lMs: solve.f2lMs as number,
          ollMs: solve.ollMs as number,
          pllMs: solve.pllMs as number,
        }
      : null,
    clientId: solve.clientId,
    solvedAt: solve.solvedAt.toISOString(),
  };
}

@Injectable()
export class SolvesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async listSolves(userId: string, query: ListSolvesQueryDto) {
    const prismaCubeType = query.cubeType ? CUBE_TYPE_TO_PRISMA[query.cubeType] : undefined;

    const where: Prisma.TimerSolveWhereInput = {
      userId,
      ...(prismaCubeType ? { cubeType: prismaCubeType } : {}),
      ...(query.sessionId ? { sessionId: query.sessionId } : {}),
    };

    const rows = await this.prisma.timerSolve.findMany({
      where,
      orderBy: [{ solvedAt: 'desc' }, { id: 'desc' }],
      take: query.limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });

    const hasMore = rows.length > query.limit;
    const pageRows = hasMore ? rows.slice(0, query.limit) : rows;
    const nextCursor = hasMore ? (pageRows[pageRows.length - 1]?.id ?? null) : null;

    const sessionStats = calculateSessionStats(
      pageRows.map((s) => ({
        timeMs: s.rawTimeMs,
        penalty: PRISMA_TO_PENALTY[s.penalty],
      }))
    );

    return {
      items: pageRows.map(serializeSolve),
      nextCursor,
      sessionStats,
    };
  }

  async createSolve(userId: string, dto: CreateSolveDto) {
    const prismaCubeType = CUBE_TYPE_TO_PRISMA[dto.cubeType];
    const prismaPenalty = PENALTY_TO_PRISMA[dto.penalty];
    const effectiveTimeMs = getEffectiveTimeMs(dto.timeMs, dto.penalty);
    const solvedAt = dto.solvedAt ? new Date(dto.solvedAt) : new Date();

    const txResult = await this.prisma.$transaction(async (tx) => {
      if (dto.clientId) {
        const existing = await tx.timerSolve.findUnique({
          where: { userId_clientId: { userId, clientId: dto.clientId } },
        });
        if (existing) {
          return {
            solve: existing,
            duplicate: true,
            xpAwarded: 0,
            totalXp: 0,
            level: 1,
            streak: 0,
          };
        }
      }

      const session = await this.resolveOrCreateSession(tx, userId, prismaCubeType, dto.sessionId);

      const previousBest = await tx.timerSolve.aggregate({
        where: {
          userId,
          cubeType: prismaCubeType,
          effectiveTimeMs: { not: null },
        },
        _min: { effectiveTimeMs: true },
      });

      const isPb =
        effectiveTimeMs !== null &&
        previousBest._min.effectiveTimeMs !== null &&
        effectiveTimeMs < previousBest._min.effectiveTimeMs;

      const created = await tx.timerSolve.create({
        data: {
          userId,
          sessionId: session.id,
          cubeType: prismaCubeType,
          scramble: dto.scramble,
          rawTimeMs: dto.timeMs,
          penalty: prismaPenalty,
          effectiveTimeMs,
          inspectionUsed: dto.inspectionUsed,
          isPb,
          crossMs: dto.splits?.crossMs ?? null,
          f2lMs: dto.splits?.f2lMs ?? null,
          ollMs: dto.splits?.ollMs ?? null,
          pllMs: dto.splits?.pllMs ?? null,
          clientId: dto.clientId ?? null,
          solvedAt,
        },
      });

      const baseXp = SOLVE_BASE_XP + (isPb ? SOLVE_PB_BONUS_XP : 0);
      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp,
        source: isPb ? 'TIMER_PB' : 'TIMER_SOLVE',
        referenceId: created.id,
        touchStreak: true,
        now: solvedAt,
      });

      return {
        solve: created,
        duplicate: false,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        level: reward.level,
        streak: reward.currentStreak,
      };
    });

    if (!txResult.duplicate) {
      this.eventEmitter.emit(DOMAIN_EVENTS.SOLVE_RECORDED, {
        userId,
        solveId: txResult.solve.id,
        cubeType: txResult.solve.cubeType,
        effectiveTimeMs: txResult.solve.effectiveTimeMs,
        isPb: txResult.solve.isPb,
        xpAwarded: txResult.xpAwarded,
      } satisfies SolveRecordedEvent);

      this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, {
        userId,
        amount: txResult.xpAwarded,
        totalXp: txResult.totalXp,
        level: txResult.level,
        streak: txResult.streak,
      } satisfies XpEarnedEvent);
    }

    return {
      solve: serializeSolve(txResult.solve),
      duplicate: txResult.duplicate,
      xpAwarded: txResult.xpAwarded,
      isPb: txResult.solve.isPb,
    };
  }

  async batchSyncSolves(userId: string, dto: BatchSyncSolvesDto) {
    const now = new Date();

    const result = await this.prisma.$transaction(async (tx) => {
      const clientIds = dto.solves.map((s) => s.clientId).filter((id): id is string => Boolean(id));

      const existingRows =
        clientIds.length > 0
          ? await tx.timerSolve.findMany({
              where: { userId, clientId: { in: clientIds } },
              select: { clientId: true },
            })
          : [];
      const existingClientIds = new Set(
        existingRows.map((r) => r.clientId).filter((id): id is string => Boolean(id))
      );

      const sessionCache = new Map<CubeType, string>();
      const bestByCube = new Map<CubeType, number | null>();
      const createdSolves: TimerSolve[] = [];
      let skippedCount = 0;
      let totalBaseXp = 0;

      for (const item of dto.solves) {
        if (item.clientId && existingClientIds.has(item.clientId)) {
          skippedCount += 1;
          continue;
        }

        const prismaCubeType = CUBE_TYPE_TO_PRISMA[item.cubeType];
        const prismaPenalty = PENALTY_TO_PRISMA[item.penalty];
        const effectiveTimeMs = getEffectiveTimeMs(item.timeMs, item.penalty);

        let sessionId = item.sessionId ?? sessionCache.get(prismaCubeType);
        if (!sessionId) {
          const session = await this.resolveOrCreateSession(tx, userId, prismaCubeType);
          sessionId = session.id;
          sessionCache.set(prismaCubeType, sessionId);
        }

        if (!bestByCube.has(prismaCubeType)) {
          const agg = await tx.timerSolve.aggregate({
            where: { userId, cubeType: prismaCubeType, effectiveTimeMs: { not: null } },
            _min: { effectiveTimeMs: true },
          });
          bestByCube.set(prismaCubeType, agg._min.effectiveTimeMs ?? null);
        }

        const currentBest = bestByCube.get(prismaCubeType) ?? null;
        const isPb =
          effectiveTimeMs !== null && currentBest !== null && effectiveTimeMs < currentBest;
        if (effectiveTimeMs !== null && (currentBest === null || effectiveTimeMs < currentBest)) {
          bestByCube.set(prismaCubeType, effectiveTimeMs);
        }

        const created = await tx.timerSolve.create({
          data: {
            userId,
            sessionId,
            cubeType: prismaCubeType,
            scramble: item.scramble,
            rawTimeMs: item.timeMs,
            penalty: prismaPenalty,
            effectiveTimeMs,
            inspectionUsed: item.inspectionUsed,
            isPb,
            crossMs: item.splits?.crossMs ?? null,
            f2lMs: item.splits?.f2lMs ?? null,
            ollMs: item.splits?.ollMs ?? null,
            pllMs: item.splits?.pllMs ?? null,
            clientId: item.clientId ?? null,
            solvedAt: item.solvedAt ? new Date(item.solvedAt) : now,
          },
        });

        if (item.clientId) {
          existingClientIds.add(item.clientId);
        }
        createdSolves.push(created);
        totalBaseXp += SOLVE_BASE_XP + (isPb ? SOLVE_PB_BONUS_XP : 0);
      }

      if (createdSolves.length === 0) {
        return {
          createdSolves: [],
          skippedCount,
          xpAwarded: 0,
          totalXp: 0,
          level: 1,
          streak: 0,
        };
      }

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp: totalBaseXp,
        source: 'TIMER_SOLVE',
        referenceId: `batch:${createdSolves.length}`,
        touchStreak: true,
        now,
      });

      return {
        createdSolves,
        skippedCount,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        level: reward.level,
        streak: reward.currentStreak,
      };
    });

    if (result.createdSolves.length > 0) {
      const fastest = result.createdSolves.reduce<TimerSolve | null>((best, curr) => {
        if (curr.effectiveTimeMs === null) return best;
        if (!best || best.effectiveTimeMs === null || curr.effectiveTimeMs < best.effectiveTimeMs) {
          return curr;
        }
        return best;
      }, null);

      const sample = fastest ?? result.createdSolves[0];
      if (sample) {
        this.eventEmitter.emit(DOMAIN_EVENTS.SOLVE_RECORDED, {
          userId,
          solveId: sample.id,
          cubeType: sample.cubeType,
          effectiveTimeMs: sample.effectiveTimeMs,
          isPb: result.createdSolves.some((s) => s.isPb),
          xpAwarded: result.xpAwarded,
        } satisfies SolveRecordedEvent);
      }

      this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, {
        userId,
        amount: result.xpAwarded,
        totalXp: result.totalXp,
        level: result.level,
        streak: result.streak,
      } satisfies XpEarnedEvent);
    }

    return {
      syncedCount: result.createdSolves.length,
      skippedCount: result.skippedCount,
      xpAwarded: result.xpAwarded,
      items: result.createdSolves.map(serializeSolve),
    };
  }

  async updatePenalty(userId: string, solveId: string, dto: UpdateSolvePenaltyDto) {
    const existing = await this.prisma.timerSolve.findFirst({
      where: { id: solveId, userId },
    });

    if (!existing) {
      throw new NotFoundException(`Solve "${solveId}" not found`);
    }

    const prismaPenalty = PENALTY_TO_PRISMA[dto.penalty];
    const effectiveTimeMs = getEffectiveTimeMs(existing.rawTimeMs, dto.penalty);

    const updated = await this.prisma.timerSolve.update({
      where: { id: existing.id },
      data: {
        penalty: prismaPenalty,
        effectiveTimeMs,
      },
    });

    return { solve: serializeSolve(updated) };
  }

  async deleteSolve(userId: string, solveId: string) {
    const deleted = await this.prisma.timerSolve.deleteMany({
      where: { id: solveId, userId },
    });

    if (deleted.count === 0) {
      throw new NotFoundException(`Solve "${solveId}" not found`);
    }

    return { success: true, id: solveId };
  }

  async clearSession(userId: string, sessionId: string) {
    const session = await this.prisma.solveSession.findFirst({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException(`Solve session "${sessionId}" not found`);
    }

    const deleted = await this.prisma.timerSolve.deleteMany({
      where: { sessionId: session.id, userId },
    });

    return {
      success: true,
      sessionId: session.id,
      deletedCount: deleted.count,
    };
  }

  async getStats(userId: string, query: SolveStatsQueryDto) {
    const prismaCubeType = CUBE_TYPE_TO_PRISMA[query.cubeType];
    const since = this.resolveRangeStart(query.range);

    const solves = await this.prisma.timerSolve.findMany({
      where: {
        userId,
        cubeType: prismaCubeType,
        ...(since ? { solvedAt: { gte: since } } : {}),
      },
      orderBy: [{ solvedAt: 'desc' }, { id: 'desc' }],
    });

    const summary = calculateSessionStats(
      solves.map((s) => ({
        timeMs: s.rawTimeMs,
        penalty: PRISMA_TO_PENALTY[s.penalty],
      }))
    );

    const validTimes = solves.map((s) => s.effectiveTimeMs).filter((t): t is number => t !== null);

    const distribution = this.buildDistributionBuckets(validTimes);
    const cfopSplits = this.buildCfopSplits(solves);
    const milestones = this.buildMilestones(summary.bestMs);
    const coachInsights = this.buildCoachInsights(summary, cfopSplits);

    return {
      cubeType: query.cubeType,
      range: query.range,
      summary,
      distribution,
      cfopSplits,
      milestones,
      coachInsights,
    };
  }

  private async resolveOrCreateSession(
    tx: Prisma.TransactionClient,
    userId: string,
    cubeType: CubeType,
    sessionId?: string
  ) {
    if (sessionId) {
      const owned = await tx.solveSession.findFirst({
        where: { id: sessionId, userId },
      });
      if (!owned) {
        throw new NotFoundException(`Solve session "${sessionId}" not found`);
      }
      return owned;
    }

    const existing = await tx.solveSession.findFirst({
      where: { userId, cubeType, isArchived: false },
      orderBy: { createdAt: 'asc' },
    });

    if (existing) return existing;

    return tx.solveSession.create({
      data: {
        userId,
        cubeType,
        name: `${PRISMA_TO_CUBE_TYPE[cubeType]} Default`,
      },
    });
  }

  private resolveRangeStart(range: SolveStatsQueryDto['range']): Date | null {
    if (range === 'all') return null;
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    return new Date(Date.now() - days * 86_400_000);
  }

  private buildDistributionBuckets(validTimesMs: number[]) {
    const defs = [
      { range: '<10s', min: 0, max: 10_000, color: '#58CC02' },
      { range: '10-12s', min: 10_000, max: 12_000, color: '#1CB0F6' },
      { range: '12-15s', min: 12_000, max: 15_000, color: '#FFC800' },
      { range: '15-18s', min: 15_000, max: 18_000, color: '#FF9600' },
      { range: '18s+', min: 18_000, max: Number.POSITIVE_INFINITY, color: '#FF4B4B' },
    ];

    const counts = defs.map((d) => ({
      ...d,
      count: validTimesMs.filter((t) => t >= d.min && t < d.max).length,
    }));

    const maxCount = Math.max(1, ...counts.map((c) => c.count));

    return counts.map((c) => ({
      range: c.range,
      count: c.count,
      pct: c.count === 0 ? 0 : Math.round((c.count / maxCount) * 100),
      color: c.color,
    }));
  }

  private buildCfopSplits(solves: TimerSolve[]) {
    const withSplits = solves.filter(
      (s) => s.crossMs !== null && s.f2lMs !== null && s.ollMs !== null && s.pllMs !== null
    );

    if (withSplits.length === 0) {
      return null;
    }

    const avg = (vals: number[]) => Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const crossMs = avg(withSplits.map((s) => s.crossMs as number));
    const f2lMs = avg(withSplits.map((s) => s.f2lMs as number));
    const ollMs = avg(withSplits.map((s) => s.ollMs as number));
    const pllMs = avg(withSplits.map((s) => s.pllMs as number));
    const total = Math.max(1, crossMs + f2lMs + ollMs + pllMs);

    return {
      sampleCount: withSplits.length,
      phases: [
        {
          phase: 'CROSS',
          avgMs: crossMs,
          targetMs: 2000,
          pct: Math.round((crossMs / total) * 100),
          onTarget: crossMs <= 2000,
        },
        {
          phase: 'F2L',
          avgMs: f2lMs,
          targetMs: 5500,
          pct: Math.round((f2lMs / total) * 100),
          onTarget: f2lMs <= 5500,
        },
        {
          phase: 'OLL',
          avgMs: ollMs,
          targetMs: 2500,
          pct: Math.round((ollMs / total) * 100),
          onTarget: ollMs <= 2500,
        },
        {
          phase: 'PLL',
          avgMs: pllMs,
          targetMs: 2000,
          pct: Math.round((pllMs / total) * 100),
          onTarget: pllMs <= 2000,
        },
      ],
    };
  }

  private buildMilestones(bestMs: number | null) {
    const targets = [
      { id: 'sub_60', label: 'Sub-60s (Dưới 1 phút)', thresholdMs: 60_000 },
      { id: 'sub_30', label: 'Sub-30s (Bậc Thầy F2L)', thresholdMs: 30_000 },
      { id: 'sub_20', label: 'Sub-20s (Speedcuber Chuyên Nghiệp)', thresholdMs: 20_000 },
      { id: 'sub_15', label: 'Sub-15s (Chớp Mắt)', thresholdMs: 15_000 },
      { id: 'sub_10', label: 'Sub-10s (Huyền Thoại Đỉnh Cao)', thresholdMs: 10_000 },
    ];

    return targets.map((m) => ({
      ...m,
      achieved: bestMs !== null && bestMs < m.thresholdMs,
    }));
  }

  private buildCoachInsights(
    summary: ReturnType<typeof calculateSessionStats>,
    cfopSplits: ReturnType<SolvesService['buildCfopSplits']>
  ) {
    const tips: { title: string; body: string; ctaRoute: string }[] = [];

    if (summary.count === 0) {
      tips.push({
        title: '🚀 Bắt đầu ghi nhận phiên giải đầu tiên',
        body: 'Hoàn thành ít nhất 5 lượt giải trong Speed Timer để huấn luyện viên AI tính Ao5 và phân tích điểm nghẽn của bạn.',
        ctaRoute: '/timer',
      });
      return tips;
    }

    if (summary.dnfCount > 0 && summary.dnfCount / summary.count > 0.15) {
      tips.push({
        title: '⚠️ Tỷ lệ DNF cao — Kiểm soát độ chính xác',
        body: 'Hơn 15% lượt giải bị DNF. Hãy giảm tốc độ xoay 10% và tận dụng tối đa 15 giây quan sát WCA để tránh vượt giờ hoặc lắp sai.',
        ctaRoute: '/timer',
      });
    }

    if (cfopSplits) {
      const f2l = cfopSplits.phases.find((p) => p.phase === 'F2L');
      if (f2l && !f2l.onTarget) {
        tips.push({
          title: '🎯 Điểm nghẽn lớn nhất: F2L Lookahead',
          body: `Trung bình F2L của bạn là ${(f2l.avgMs / 1000).toFixed(2)}s (${f2l.pct}% tổng thời gian). Hãy tập quay chậm không dừng (Slow Turning) để loại bỏ pause giữa các cặp.`,
          ctaRoute: '/practice',
        });
      }
    } else if (summary.meanMs !== null && summary.meanMs > 25_000) {
      tips.push({
        title: '🧩 Tối ưu F2L & 2-Look OLL/PLL',
        body: 'Với thời gian trung bình trên 25s, việc thuộc trọn bộ công thức Sune, T-Perm và luyện Right/Left Trigger sẽ giúp bạn bứt phá xuống Sub-20s nhanh nhất.',
        ctaRoute: '/practice',
      });
    } else {
      tips.push({
        title: '⚡ Tinh chỉnh Fingertricks trong Algorithm Gym',
        body: 'Tốc độ của bạn đã rất ổn định! Hãy drill T-Perm, Jb-Perm và Ua-Perm xuống dưới 1.5s để đẩy Ao12 lên tầm cao mới.',
        ctaRoute: '/practice',
      });
    }

    return tips;
  }
}
