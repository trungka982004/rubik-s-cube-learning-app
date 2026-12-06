import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import type { LeagueTier } from '@prisma/client';
import { buildCohortId, getWeekStartUtc } from '../../common/utils/xp-ledger.util';
import { PrismaService } from '../../prisma/prisma.service';
import type { GlobalLeaderboardQueryDto } from './leaderboard.dto';

const TIER_ORDER: readonly LeagueTier[] = ['BRONZE', 'SILVER', 'GOLD', 'SAPPHIRE', 'DIAMOND'];
const PROMOTE_CUTOFF = 10;
const DEMOTE_COUNT = 5;
const MIN_COHORT_FOR_DEMOTION = 15;
const ROLLOVER_ADVISORY_LOCK_KEY = 7742026;

export function getNextLeagueTier(tier: LeagueTier): LeagueTier {
  const idx = TIER_ORDER.indexOf(tier);
  if (idx < 0 || idx >= TIER_ORDER.length - 1) return tier;
  return TIER_ORDER[idx + 1] as LeagueTier;
}

export function getPrevLeagueTier(tier: LeagueTier): LeagueTier {
  const idx = TIER_ORDER.indexOf(tier);
  if (idx <= 0) return tier;
  return TIER_ORDER[idx - 1] as LeagueTier;
}

@Injectable()
export class LeaderboardService {
  private readonly logger = new Logger(LeaderboardService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getWeeklyLeaderboard(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    const weekStart = getWeekStartUtc(now);
    const weekEndsAt = new Date(weekStart.getTime() + 7 * 86_400_000);
    const secondsRemaining = Math.max(0, Math.floor((weekEndsAt.getTime() - now.getTime()) / 1000));

    const isEligibleLearner = user.role === 'USER' && !user.isBanned;
    const defaultCohortId = buildCohortId(weekStart, user.leagueTier);
    const myEntry = isEligibleLearner
      ? await this.prisma.leagueWeekEntry.upsert({
          where: { weekStart_userId: { weekStart, userId } },
          update: {},
          create: {
            weekStart,
            leagueTier: user.leagueTier,
            cohortId: defaultCohortId,
            userId,
            weeklyXp: 0,
          },
        })
      : {
          leagueTier: user.leagueTier,
          cohortId: defaultCohortId,
        };

    const entries = await this.prisma.leagueWeekEntry.findMany({
      where: {
        weekStart,
        cohortId: myEntry.cohortId,
        user: {
          role: 'USER',
          isBanned: false,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            level: true,
            totalXp: true,
            currentStreak: true,
            leagueTier: true,
          },
        },
      },
      orderBy: [{ weeklyXp: 'desc' }, { user: { totalXp: 'desc' } }],
    });

    const totalInCohort = entries.length;
    const canPromote = myEntry.leagueTier !== 'DIAMOND';
    const canDemote = myEntry.leagueTier !== 'BRONZE' && totalInCohort > MIN_COHORT_FOR_DEMOTION;
    const demoteStartRank = totalInCohort - DEMOTE_COUNT + 1;

    const rankings = entries.map((entry, idx) => {
      const rank = idx + 1;
      let zone: 'promote' | 'stay' | 'demote' = 'stay';
      if (canPromote && rank <= PROMOTE_CUTOFF) {
        zone = 'promote';
      } else if (canDemote && rank >= demoteStartRank) {
        zone = 'demote';
      }

      return {
        rank,
        userId: entry.userId,
        username: entry.user.username,
        avatarUrl: entry.user.avatarUrl,
        level: entry.user.level,
        weeklyXP: entry.weeklyXp,
        totalXP: entry.user.totalXp,
        streak: entry.user.currentStreak,
        isCurrentUser: entry.userId === userId,
        zone,
      };
    });

    const myRanking = rankings.find((r) => r.isCurrentUser) ?? null;

    return {
      weekStart: weekStart.toISOString().slice(0, 10),
      weekEndsAt: weekEndsAt.toISOString(),
      secondsRemaining,
      leagueTier: myEntry.leagueTier,
      cohortId: myEntry.cohortId,
      promoteTopN: canPromote ? PROMOTE_CUTOFF : 0,
      demoteBottomN: canDemote ? DEMOTE_COUNT : 0,
      myRanking,
      rankings,
    };
  }

  async getGlobalLeaderboard(query: GlobalLeaderboardQueryDto, currentUserId?: string) {
    const learnerWhere = { role: 'USER' as const, isBanned: false };

    const [users, totalUsers] = await Promise.all([
      this.prisma.user.findMany({
        where: learnerWhere,
        select: {
          id: true,
          username: true,
          avatarUrl: true,
          level: true,
          totalXp: true,
          currentStreak: true,
          leagueTier: true,
        },
        orderBy: [{ totalXp: 'desc' }, { createdAt: 'asc' }],
        skip: query.offset,
        take: query.limit,
      }),
      this.prisma.user.count({ where: learnerWhere }),
    ]);

    return {
      totalUsers,
      limit: query.limit,
      offset: query.offset,
      rankings: users.map((u, idx) => ({
        rank: query.offset + idx + 1,
        userId: u.id,
        username: u.username,
        avatarUrl: u.avatarUrl,
        level: u.level,
        totalXP: u.totalXp,
        streak: u.currentStreak,
        leagueTier: u.leagueTier,
        isCurrentUser: currentUserId ? u.id === currentUserId : false,
      })),
    };
  }

  async getMyRank(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const learnerWhere = { role: 'USER' as const, isBanned: false };
    const weekStart = getWeekStartUtc();
    const [usersAboveGlobal, totalUsers, weeklyEntry] = await Promise.all([
      this.prisma.user.count({
        where: { ...learnerWhere, totalXp: { gt: user.totalXp } },
      }),
      this.prisma.user.count({ where: learnerWhere }),
      this.prisma.leagueWeekEntry.findUnique({
        where: { weekStart_userId: { weekStart, userId } },
      }),
    ]);

    let weeklyRank: number | null = null;
    if (weeklyEntry && user.role === 'USER' && !user.isBanned) {
      const aboveWeekly = await this.prisma.leagueWeekEntry.count({
        where: {
          weekStart,
          cohortId: weeklyEntry.cohortId,
          weeklyXp: { gt: weeklyEntry.weeklyXp },
          user: learnerWhere,
        },
      });
      weeklyRank = aboveWeekly + 1;
    }

    return {
      userId: user.id,
      globalRank: usersAboveGlobal + 1,
      totalUsers,
      leagueTier: user.leagueTier,
      weeklyRank,
      weeklyXP: weeklyEntry?.weeklyXp ?? 0,
      totalXP: user.totalXp,
      level: user.level,
    };
  }

  /**
   * Runs every Monday at 00:05 UTC.
   * Uses a PostgreSQL advisory lock so horizontally scaled replicas execute rollover once.
   */
  @Cron('5 0 * * 1', { timeZone: 'UTC' })
  async rolloverWeeklyLeagues(): Promise<{
    processedCohorts: number;
    promoted: number;
    demoted: number;
  }> {
    const lockRows = await this.prisma.$queryRaw<{ locked: boolean }[]>`
      SELECT pg_try_advisory_lock(${ROLLOVER_ADVISORY_LOCK_KEY}) AS locked
    `;

    if (!lockRows[0]?.locked) {
      this.logger.log('Weekly league rollover skipped — advisory lock held by another instance');
      return { processedCohorts: 0, promoted: 0, demoted: 0 };
    }

    try {
      const currentWeekStart = getWeekStartUtc();
      const prevWeekStart = new Date(currentWeekStart.getTime() - 7 * 86_400_000);

      const prevEntries = await this.prisma.leagueWeekEntry.findMany({
        where: {
          weekStart: prevWeekStart,
          user: { role: 'USER', isBanned: false },
        },
        orderBy: [{ cohortId: 'asc' }, { weeklyXp: 'desc' }],
      });

      const byCohort = new Map<string, typeof prevEntries>();
      for (const entry of prevEntries) {
        const list = byCohort.get(entry.cohortId) ?? [];
        list.push(entry);
        byCohort.set(entry.cohortId, list);
      }

      let promoted = 0;
      let demoted = 0;

      for (const [, cohortEntries] of byCohort) {
        const total = cohortEntries.length;
        const canDemote = total > MIN_COHORT_FOR_DEMOTION;
        const demoteStartIdx = total - DEMOTE_COUNT;

        await this.prisma.$transaction(async (tx) => {
          for (let idx = 0; idx < cohortEntries.length; idx += 1) {
            const entry = cohortEntries[idx];
            if (!entry) continue;

            const rank = idx + 1;
            const bonusGems = rank === 1 ? 150 : rank === 2 ? 100 : rank === 3 ? 50 : 0;

            let nextTier = entry.leagueTier;
            if (rank <= PROMOTE_CUTOFF && entry.weeklyXp > 0 && entry.leagueTier !== 'DIAMOND') {
              nextTier = getNextLeagueTier(entry.leagueTier);
              promoted += 1;
            } else if (canDemote && idx >= demoteStartIdx && entry.leagueTier !== 'BRONZE') {
              nextTier = getPrevLeagueTier(entry.leagueTier);
              demoted += 1;
            }

            if (nextTier !== entry.leagueTier || bonusGems > 0) {
              await tx.user.update({
                where: { id: entry.userId },
                data: {
                  leagueTier: nextTier,
                  ...(bonusGems > 0 ? { gems: { increment: bonusGems } } : {}),
                },
              });
            }
          }
        });
      }

      this.logger.log(
        `Weekly league rollover finished: ${byCohort.size} cohorts, ${promoted} promoted, ${demoted} demoted`
      );
      return { processedCohorts: byCohort.size, promoted, demoted };
    } finally {
      await this.prisma.$queryRaw`SELECT pg_advisory_unlock(${ROLLOVER_ADVISORY_LOCK_KEY})`;
    }
  }
}
