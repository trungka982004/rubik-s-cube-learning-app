/**
 * Pure Gamification Formulas (XP, Levels, Hearts Lazy Regen, Streaks, Ranking)
 * Zero DB/UI dependencies — shared between NestJS domain services and Next.js UI.
 */

export const XP_PER_LEVEL = 500;
export const MAX_HEARTS = 5;
export const HEART_REGEN_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes per heart

export interface LevelProgress {
  level: number;
  currentLevelXP: number;
  xpPerLevel: number;
  percentage: number;
  xpToNextLevel: number;
}

export function calculateXPForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return safeLevel * XP_PER_LEVEL;
}

export function getLevelFromXP(totalXP: number): number {
  const safeXP = Math.max(0, Math.floor(totalXP));
  return Math.floor(safeXP / XP_PER_LEVEL) + 1;
}

export function getProgressToNextLevel(totalXP: number): LevelProgress {
  const safeXP = Math.max(0, Math.floor(totalXP));
  const level = getLevelFromXP(safeXP);
  const currentLevelXP = safeXP % XP_PER_LEVEL;
  const percentage = Math.round((currentLevelXP / XP_PER_LEVEL) * 10000) / 100;

  return {
    level,
    currentLevelXP,
    xpPerLevel: XP_PER_LEVEL,
    percentage,
    xpToNextLevel: XP_PER_LEVEL - currentLevelXP,
  };
}

export interface HeartRegenInput {
  hearts: number;
  lastRegenAt: Date | number | string;
  now?: Date | number;
  maxHearts?: number;
  intervalMs?: number;
}

export interface HeartRegenResult {
  hearts: number;
  regained: number;
  nextRegenAt: Date | null;
  msUntilNextHeart: number;
  /** Timestamp to persist as the updated `heartsLastRegenAt` anchor (preserves partial elapsed time). */
  updatedRegenAnchor: Date;
}

/**
 * Calculates lazily-regenerated hearts without needing a background timer per user.
 * Preserves partial elapsed intervals so users don't lose progress toward the next heart.
 */
export function calculateRegeneratedHearts(input: HeartRegenInput): HeartRegenResult {
  const maxHearts = input.maxHearts ?? MAX_HEARTS;
  const intervalMs = input.intervalMs ?? HEART_REGEN_INTERVAL_MS;
  const nowMs = input.now instanceof Date ? input.now.getTime() : (input.now ?? Date.now());
  const anchorMs =
    input.lastRegenAt instanceof Date
      ? input.lastRegenAt.getTime()
      : typeof input.lastRegenAt === 'number'
        ? input.lastRegenAt
        : Date.parse(input.lastRegenAt);

  const clampedHearts = Math.max(0, Math.min(maxHearts, Math.floor(input.hearts)));

  if (clampedHearts >= maxHearts) {
    return {
      hearts: maxHearts,
      regained: 0,
      nextRegenAt: null,
      msUntilNextHeart: 0,
      updatedRegenAnchor: new Date(nowMs),
    };
  }

  const elapsed = Math.max(0, nowMs - anchorMs);
  const ticks = Math.floor(elapsed / intervalMs);
  const missing = maxHearts - clampedHearts;
  const regained = Math.min(missing, ticks);
  const nextHearts = clampedHearts + regained;

  if (nextHearts >= maxHearts) {
    return {
      hearts: maxHearts,
      regained,
      nextRegenAt: null,
      msUntilNextHeart: 0,
      updatedRegenAnchor: new Date(nowMs),
    };
  }

  const updatedAnchorMs = anchorMs + regained * intervalMs;
  const remainderMs = nowMs - updatedAnchorMs;
  const msUntilNextHeart = Math.max(0, intervalMs - remainderMs);

  return {
    hearts: nextHearts,
    regained,
    nextRegenAt: new Date(nowMs + msUntilNextHeart),
    msUntilNextHeart,
    updatedRegenAnchor: new Date(updatedAnchorMs),
  };
}

export interface StreakEvaluationInput {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Date | string | null;
  now?: Date;
  hasStreakFreeze?: boolean;
}

export interface StreakEvaluationResult {
  currentStreak: number;
  longestStreak: number;
  status: 'unchanged' | 'incremented' | 'frozen' | 'reset';
  consumedFreeze: boolean;
}

function toUtcDayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000
  );
}

/**
 * Evaluates a user's daily streak when they complete a qualifying activity (lesson, solve, drill).
 * Uses UTC calendar days for consistent server-side behavior.
 */
export function evaluateDailyStreak(input: StreakEvaluationInput): StreakEvaluationResult {
  const now = input.now ?? new Date();
  const today = toUtcDayNumber(now);

  if (!input.lastActiveDate) {
    const nextStreak = 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(input.longestStreak, nextStreak),
      status: 'incremented',
      consumedFreeze: false,
    };
  }

  const lastDate =
    input.lastActiveDate instanceof Date ? input.lastActiveDate : new Date(input.lastActiveDate);
  const lastDay = toUtcDayNumber(lastDate);
  const dayDiff = today - lastDay;

  if (dayDiff <= 0) {
    return {
      currentStreak: Math.max(1, input.currentStreak),
      longestStreak: Math.max(input.longestStreak, Math.max(1, input.currentStreak)),
      status: 'unchanged',
      consumedFreeze: false,
    };
  }

  if (dayDiff === 1) {
    const nextStreak = input.currentStreak + 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(input.longestStreak, nextStreak),
      status: 'incremented',
      consumedFreeze: false,
    };
  }

  if (dayDiff === 2 && input.hasStreakFreeze && input.currentStreak > 0) {
    const nextStreak = input.currentStreak + 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(input.longestStreak, nextStreak),
      status: 'frozen',
      consumedFreeze: true,
    };
  }

  // Missed more than 1 day (or missed 1 day without freeze)
  return {
    currentStreak: 1,
    longestStreak: Math.max(input.longestStreak, 1),
    status: 'reset',
    consumedFreeze: false,
  };
}

export function formatStreak(streak: number): string {
  if (streak <= 0) return 'Start a new streak';
  if (streak === 1) return '1 day - Keep going!';
  if (streak === 7) return '🔥 1 week streak!';
  if (streak === 30) return '⚡ 1 month streak!';
  if (streak === 100) return '👑 100 day legend!';
  return `${streak} days`;
}

export function calculateRank(userXP: number, allUsersXP: readonly number[]): number {
  const usersAbove = allUsersXP.filter((xp) => xp > userXP).length;
  return usersAbove + 1;
}
