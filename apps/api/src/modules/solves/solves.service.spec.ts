import type { EventEmitter2 } from '@nestjs/event-emitter';
import { SolvesService } from './solves.service';

describe('SolvesService', () => {
  let service: SolvesService;
  let eventEmitter: { emit: jest.Mock };
  let tx: {
    user: { findUniqueOrThrow: jest.Mock; update: jest.Mock };
    solveSession: { findFirst: jest.Mock; create: jest.Mock };
    timerSolve: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      aggregate: jest.Mock;
      create: jest.Mock;
    };
    xpTransaction: { create: jest.Mock };
    leagueWeekEntry: { upsert: jest.Mock };
  };
  let prisma: {
    timerSolve: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(() => {
    eventEmitter = { emit: jest.fn() };
    tx = {
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: 'user-1',
          totalXp: 100,
          level: 1,
          gems: 0,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: new Date(),
          streakFreezes: 0,
          doubleXpUntil: null,
          leagueTier: 'BRONZE',
        }),
        update: jest.fn().mockResolvedValue({}),
      },
      solveSession: {
        findFirst: jest
          .fn()
          .mockResolvedValue({ id: 'sess-1', userId: 'user-1', cubeType: 'CUBE_3X3' }),
        create: jest.fn(),
      },
      timerSolve: {
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValue([]),
        aggregate: jest.fn().mockResolvedValue({ _min: { effectiveTimeMs: 15_000 } }),
        create: jest.fn().mockImplementation(async ({ data }) => ({
          id: 'solve-new',
          ...data,
          inspectionMs: null,
          movesCount: null,
          solvedAt: data.solvedAt ?? new Date(),
        })),
      },
      xpTransaction: { create: jest.fn().mockResolvedValue({}) },
      leagueWeekEntry: { upsert: jest.fn().mockResolvedValue({}) },
    };

    prisma = {
      timerSolve: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
      },
      $transaction: jest.fn((cb: (client: typeof tx) => Promise<unknown>) => cb(tx)),
    };

    service = new SolvesService(prisma as never, eventEmitter as unknown as EventEmitter2);
  });

  it('detects personal best and awards 15 base + 25 PB bonus XP', async () => {
    const res = await service.createSolve('user-1', {
      cubeType: '3x3',
      timeMs: 12_450,
      scramble: "R U R' U' F2 D L2 B'",
      penalty: 'none',
      inspectionUsed: true,
    });

    expect(res.isPb).toBe(true);
    expect(res.xpAwarded).toBe(40);
    expect(res.solve.effectiveTimeMs).toBe(12_450);
  });

  it('deduplicates solves by clientId on batch sync without double-awarding XP', async () => {
    tx.timerSolve.findMany.mockResolvedValue([
      { clientId: '11111111-1111-4111-8111-111111111111' },
    ]);

    const res = await service.batchSyncSolves('user-1', {
      solves: [
        {
          clientId: '11111111-1111-4111-8111-111111111111',
          cubeType: '3x3',
          timeMs: 16_000,
          scramble: 'R U R2 F',
          penalty: 'none',
          inspectionUsed: true,
        },
        {
          clientId: '22222222-2222-4222-8222-222222222222',
          cubeType: '3x3',
          timeMs: 14_000,
          scramble: "U' R2 F' L",
          penalty: 'none',
          inspectionUsed: true,
        },
      ],
    });

    expect(res.skippedCount).toBe(1);
    expect(res.syncedCount).toBe(1);
    expect(res.xpAwarded).toBe(40); // 14s beats 15s PB
  });

  it('toggles +2 and DNF strictly from immutable rawTimeMs with zero drift', async () => {
    const stored = {
      id: 'solve-1',
      userId: 'user-1',
      sessionId: 'sess-1',
      cubeType: 'CUBE_3X3' as const,
      scramble: 'R U',
      rawTimeMs: 10_000,
      penalty: 'NONE' as const,
      effectiveTimeMs: 10_000,
      inspectionUsed: true,
      inspectionMs: null,
      movesCount: null,
      isPb: false,
      crossMs: null,
      f2lMs: null,
      ollMs: null,
      pllMs: null,
      clientId: null,
      solvedAt: new Date(),
    };
    prisma.timerSolve.findFirst.mockResolvedValue(stored);
    prisma.timerSolve.update.mockImplementation(async ({ data }) => ({
      ...stored,
      ...data,
    }));

    const plusTwo = await service.updatePenalty('user-1', 'solve-1', { penalty: '+2' });
    expect(plusTwo.solve.rawTimeMs).toBe(10_000);
    expect(plusTwo.solve.effectiveTimeMs).toBe(12_000);

    const dnf = await service.updatePenalty('user-1', 'solve-1', { penalty: 'DNF' });
    expect(dnf.solve.rawTimeMs).toBe(10_000);
    expect(dnf.solve.effectiveTimeMs).toBeNull();
  });

  it('computes WCA Ao5, distribution, CFOP splits, and Coach insights in getStats', async () => {
    const times = [11_000, 12_000, 13_000, 14_000, 15_000];
    prisma.timerSolve.findMany.mockResolvedValue(
      times.map((ms, idx) => ({
        id: `s-${idx}`,
        userId: 'user-1',
        sessionId: 'sess-1',
        cubeType: 'CUBE_3X3',
        scramble: 'R U',
        rawTimeMs: ms,
        penalty: 'NONE',
        effectiveTimeMs: ms,
        inspectionUsed: true,
        inspectionMs: null,
        movesCount: null,
        isPb: idx === 0,
        crossMs: 1800,
        f2lMs: 6800,
        ollMs: 2100,
        pllMs: 2000,
        clientId: null,
        solvedAt: new Date(),
      }))
    );

    const stats = await service.getStats('user-1', { cubeType: '3x3', range: '30d' });

    expect(stats.summary.bestMs).toBe(11_000);
    expect(stats.summary.ao5Ms).toBe(13_000);
    expect(stats.cfopSplits?.sampleCount).toBe(5);
    expect(stats.coachInsights.some((t) => t.title.includes('F2L'))).toBe(true);
    expect(stats.milestones.find((m) => m.id === 'sub_15')?.achieved).toBe(true);
    expect(stats.milestones.find((m) => m.id === 'sub_10')?.achieved).toBe(false);
  });
});
