import { evaluateDailyStreak, getLevelFromXP } from '@cubilingo/shared';
import type { LeagueTier, Prisma, XpSource } from '@prisma/client';

/**
 * Returns UTC midnight of the Monday starting the current ISO week.
 */
export function getWeekStartUtc(date: Date = new Date()): Date {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  utc.setUTCDate(utc.getUTCDate() + diffToMonday);
  return utc;
}

/**
 * Returns UTC midnight of today (for DailyQuest.date).
 */
export function getTodayUtcDate(date: Date = new Date()): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export interface AwardActivityInput {
  tx: Prisma.TransactionClient;
  userId: string;
  baseXp: number;
  gems?: number;
  source: XpSource;
  referenceId?: string;
  touchStreak?: boolean;
  now?: Date;
}

export interface AwardActivityResult {
  xpAwarded: number;
  gemsAwarded: number;
  totalXp: number;
  level: number;
  gems: number;
  currentStreak: number;
  longestStreak: number;
  streakUpdated: boolean;
}

/**
 * Server-authoritative XP, Gem, Streak, Level, and Weekly League updater.
 * Always executes inside a Prisma interactive transaction.
 */
export async function awardUserActivity(input: AwardActivityInput): Promise<AwardActivityResult> {
  const { tx, userId, baseXp, gems = 0, source, referenceId, touchStreak = true } = input;
  const now = input.now ?? new Date();

  const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });

  const hasDoubleXp = user.doubleXpUntil !== null && user.doubleXpUntil.getTime() > now.getTime();
  const xpAwarded = baseXp > 0 ? (hasDoubleXp ? baseXp * 2 : baseXp) : 0;
  const gemsAwarded = Math.max(0, gems);

  const nextTotalXp = user.totalXp + xpAwarded;
  const nextLevel = getLevelFromXP(nextTotalXp);
  const nextGems = user.gems + gemsAwarded;

  let currentStreak = user.currentStreak;
  let longestStreak = user.longestStreak;
  let streakFreezes = user.streakFreezes;
  let lastActiveDate = user.lastActiveDate;
  let streakUpdated = false;

  if (touchStreak) {
    const streakEval = evaluateDailyStreak({
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      lastActiveDate: user.lastActiveDate,
      hasStreakFreeze: user.streakFreezes > 0,
      now,
    });
    currentStreak = streakEval.currentStreak;
    longestStreak = streakEval.longestStreak;
    if (streakEval.consumedFreeze) {
      streakFreezes = Math.max(0, streakFreezes - 1);
    }
    lastActiveDate = now;
    streakUpdated = streakEval.status !== 'unchanged';
  }

  await tx.user.update({
    where: { id: userId },
    data: {
      totalXp: nextTotalXp,
      level: nextLevel,
      gems: nextGems,
      currentStreak,
      longestStreak,
      streakFreezes,
      lastActiveDate,
    },
  });

  if (xpAwarded > 0) {
    await tx.xpTransaction.create({
      data: {
        userId,
        amount: xpAwarded,
        source,
        referenceId: referenceId ?? null,
      },
    });

    const weekStart = getWeekStartUtc(now);
    const cohortId = buildCohortId(weekStart, user.leagueTier);

    await tx.leagueWeekEntry.upsert({
      where: {
        weekStart_userId: {
          weekStart,
          userId,
        },
      },
      update: {
        weeklyXp: { increment: xpAwarded },
      },
      create: {
        weekStart,
        leagueTier: user.leagueTier,
        cohortId,
        userId,
        weeklyXp: xpAwarded,
      },
    });
  }

  return {
    xpAwarded,
    gemsAwarded,
    totalXp: nextTotalXp,
    level: nextLevel,
    gems: nextGems,
    currentStreak,
    longestStreak,
    streakUpdated,
  };
}

export function buildCohortId(weekStart: Date, tier: LeagueTier): string {
  const isoWeek = weekStart.toISOString().slice(0, 10);
  return `${isoWeek}-${tier}-01`;
}
