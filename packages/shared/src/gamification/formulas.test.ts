import { describe, expect, it } from 'vitest';
import {
  HEART_REGEN_INTERVAL_MS,
  MAX_HEARTS,
  calculateRank,
  calculateRegeneratedHearts,
  calculateXPForLevel,
  evaluateDailyStreak,
  formatStreak,
  getLevelFromXP,
  getProgressToNextLevel,
} from './formulas';

describe('gamification formulas', () => {
  it('computes XP levels and progress accurately', () => {
    expect(getLevelFromXP(0)).toBe(1);
    expect(getLevelFromXP(499)).toBe(1);
    expect(getLevelFromXP(500)).toBe(2);
    expect(calculateXPForLevel(3)).toBe(1500);

    expect(getProgressToNextLevel(750)).toEqual({
      level: 2,
      currentLevelXP: 250,
      xpPerLevel: 500,
      percentage: 50,
      xpToNextLevel: 250,
    });
  });

  it('lazily regenerates hearts and preserves partial elapsed intervals', () => {
    const anchor = new Date('2026-01-01T10:00:00.000Z');
    // 45 minutes later = 1 heart regenerated, 15 minutes carried over toward next heart
    const now = new Date(anchor.getTime() + HEART_REGEN_INTERVAL_MS * 1.5);

    const result = calculateRegeneratedHearts({
      hearts: 2,
      lastRegenAt: anchor,
      now,
    });

    expect(result.hearts).toBe(3);
    expect(result.regained).toBe(1);
    expect(result.msUntilNextHeart).toBe(HEART_REGEN_INTERVAL_MS * 0.5);
    expect(result.updatedRegenAnchor.getTime()).toBe(anchor.getTime() + HEART_REGEN_INTERVAL_MS);

    // Full cap
    const capped = calculateRegeneratedHearts({
      hearts: 4,
      lastRegenAt: anchor,
      now: new Date(anchor.getTime() + HEART_REGEN_INTERVAL_MS * 10),
    });
    expect(capped.hearts).toBe(MAX_HEARTS);
    expect(capped.regained).toBe(1);
    expect(capped.nextRegenAt).toBeNull();
    expect(capped.msUntilNextHeart).toBe(0);
  });

  it('evaluates daily streaks across same-day, consecutive-day, freeze, and reset cases', () => {
    const day1 = new Date('2026-05-10T18:00:00.000Z');
    const day1Later = new Date('2026-05-10T22:00:00.000Z');
    const day2 = new Date('2026-05-11T09:00:00.000Z');
    const day3 = new Date('2026-05-12T09:00:00.000Z');
    const day5 = new Date('2026-05-14T09:00:00.000Z');

    expect(
      evaluateDailyStreak({
        currentStreak: 3,
        longestStreak: 5,
        lastActiveDate: day1,
        now: day1Later,
      })
    ).toMatchObject({ currentStreak: 3, status: 'unchanged', consumedFreeze: false });

    expect(
      evaluateDailyStreak({ currentStreak: 3, longestStreak: 3, lastActiveDate: day1, now: day2 })
    ).toMatchObject({ currentStreak: 4, longestStreak: 4, status: 'incremented' });

    expect(
      evaluateDailyStreak({
        currentStreak: 4,
        longestStreak: 4,
        lastActiveDate: day1,
        now: day3,
        hasStreakFreeze: true,
      })
    ).toMatchObject({ currentStreak: 5, longestStreak: 5, status: 'frozen', consumedFreeze: true });

    expect(
      evaluateDailyStreak({
        currentStreak: 4,
        longestStreak: 4,
        lastActiveDate: day1,
        now: day5,
        hasStreakFreeze: true,
      })
    ).toMatchObject({ currentStreak: 1, longestStreak: 4, status: 'reset', consumedFreeze: false });
  });

  it('formats streaks and calculates XP rank', () => {
    expect(formatStreak(0)).toBe('Start a new streak');
    expect(formatStreak(7)).toContain('1 week');
    expect(calculateRank(1200, [2000, 1500, 1200, 800])).toBe(3);
  });
});
