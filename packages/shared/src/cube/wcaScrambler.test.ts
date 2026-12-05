import { describe, expect, it } from 'vitest';
import {
  type SolveTimeEntry,
  WCA_CUBES,
  calculateAo5,
  calculateAo12,
  calculateSessionStats,
  formatSolveTime,
  generateWCAScrambleForCube,
  getEffectiveTimeMs,
  isPersonalBest,
} from './wcaScrambler';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('wcaScrambler', () => {
  it('generates exact WCA move counts for 2x2, 3x3, 4x4, and 5x5', () => {
    const rng = createSeededRng(42);
    for (const type of ['2x2', '3x3', '4x4', '5x5'] as const) {
      const scramble = generateWCAScrambleForCube(type, rng);
      const moves = scramble.split(' ');
      expect(moves).toHaveLength(WCA_CUBES[type].movesCount);
    }
  });

  it('never repeats consecutive faces on 2x2 and prevents opposite-axis sandwiches on 3x3', () => {
    const rng = createSeededRng(1337);
    const opp: Record<string, string> = { U: 'D', D: 'U', L: 'R', R: 'L', F: 'B', B: 'F' };

    for (let run = 0; run < 20; run++) {
      const m2 = generateWCAScrambleForCube('2x2', rng).split(' ');
      for (let i = 1; i < m2.length; i++) {
        expect(m2[i]?.[0]).not.toBe(m2[i - 1]?.[0]);
      }

      const m3 = generateWCAScrambleForCube('3x3', rng).split(' ');
      for (let i = 1; i < m3.length; i++) {
        const cur = m3[i]?.[0] ?? '';
        const prev = m3[i - 1]?.[0] ?? '';
        expect(cur).not.toBe(prev);
        if (i >= 2) {
          const prev2 = m3[i - 2]?.[0] ?? '';
          expect(cur === prev2 && opp[cur] === prev).toBe(false);
        }
      }
    }
  });

  it('computes effective times and formats ms cleanly', () => {
    expect(getEffectiveTimeMs(12340, 'none')).toBe(12340);
    expect(getEffectiveTimeMs(12340, '+2')).toBe(14340);
    expect(getEffectiveTimeMs(12340, 'DNF')).toBeNull();

    expect(formatSolveTime(null)).toBe('-');
    expect(formatSolveTime('DNF')).toBe('DNF');
    expect(formatSolveTime(12340, 'none')).toBe('12.34');
    expect(formatSolveTime(14340, '+2')).toBe('14.34+');
    expect(formatSolveTime(65430, 'none')).toBe('1:05.43');
    expect(formatSolveTime(12340, 'DNF')).toBe('DNF');
  });

  it('computes WCA Ao5 correctly (trims 1 best & 1 worst, tolerates 1 DNF, fails on 2 DNFs)', () => {
    const solves: SolveTimeEntry[] = [
      { timeMs: 10_000, penalty: 'none' }, // best (dropped)
      { timeMs: 12_000, penalty: 'none' },
      { timeMs: 11_000, penalty: '+2' }, // effective 13_000
      { timeMs: 14_000, penalty: 'none' },
      { timeMs: 20_000, penalty: 'none' }, // worst (dropped)
    ];
    // Remaining: 12000, 13000, 14000 -> avg 13000
    expect(calculateAo5(solves)).toBe(13_000);

    const oneDnf: SolveTimeEntry[] = [
      { timeMs: 10_000, penalty: 'none' }, // best (dropped)
      { timeMs: 12_000, penalty: 'none' },
      { timeMs: 13_000, penalty: 'none' },
      { timeMs: 14_000, penalty: 'none' },
      { timeMs: 9_000, penalty: 'DNF' }, // worst (dropped)
    ];
    expect(calculateAo5(oneDnf)).toBe(13_000);

    const twoDnfs: SolveTimeEntry[] = [
      { timeMs: 10_000, penalty: 'DNF' },
      { timeMs: 12_000, penalty: 'DNF' },
      { timeMs: 13_000, penalty: 'none' },
      { timeMs: 14_000, penalty: 'none' },
      { timeMs: 15_000, penalty: 'none' },
    ];
    expect(calculateAo5(twoDnfs)).toBe('DNF');
    expect(calculateAo5(solves.slice(0, 4))).toBeNull();
  });

  it('computes Ao12, session stats, and PB checks', () => {
    const solves: SolveTimeEntry[] = Array.from({ length: 12 }, (_, idx) => ({
      timeMs: (idx + 1) * 1000,
      penalty: 'none',
    }));
    // Trims 1000 and 12000 -> mean of 2000..11000 = 6500
    expect(calculateAo12(solves)).toBe(6500);

    const stats = calculateSessionStats(solves);
    expect(stats.count).toBe(12);
    expect(stats.validCount).toBe(12);
    expect(stats.bestMs).toBe(1000);
    expect(stats.worstMs).toBe(12_000);
    expect(stats.ao12Ms).toBe(6500);

    expect(isPersonalBest({ timeMs: 900, penalty: 'none' }, solves)).toBe(true);
    expect(isPersonalBest({ timeMs: 900, penalty: '+2' }, solves)).toBe(false);
    expect(isPersonalBest({ timeMs: 500, penalty: 'DNF' }, solves)).toBe(false);
    expect(isPersonalBest({ timeMs: 500, penalty: 'none' }, [])).toBe(false);
  });
});
