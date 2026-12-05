/**
 * WCA Scramble Generators (2x2 to 5x5) and Official WCA Timing Statistics
 * Pure TypeScript — shared between Next.js Timer UI and NestJS Solves API.
 */

export const WCA_CUBE_TYPES = ['2x2', '3x3', '4x4', '5x5'] as const;
export type WCACubeType = (typeof WCA_CUBE_TYPES)[number];

export const SOLVE_PENALTIES = ['none', '+2', 'DNF'] as const;
export type SolvePenalty = (typeof SOLVE_PENALTIES)[number];

export interface WCACubeConfig {
  id: WCACubeType;
  name: string;
  badge: string;
  icon: string;
  color: string;
  movesCount: number;
  movesHint: string;
}

export const WCA_CUBES: Record<WCACubeType, WCACubeConfig> = {
  '2x2': {
    id: '2x2',
    name: '2×2×2',
    badge: '2×2',
    icon: '🧊',
    color: '#1CB0F6',
    movesCount: 11,
    movesHint: '11 bước U, R, F',
  },
  '3x3': {
    id: '3x3',
    name: '3×3×3',
    badge: '3×3',
    icon: '⚡',
    color: '#58CC02',
    movesCount: 21,
    movesHint: '21 bước WCA chuẩn',
  },
  '4x4': {
    id: '4x4',
    name: '4×4×4',
    badge: '4×4',
    icon: '🔥',
    color: '#FFC800',
    movesCount: 42,
    movesHint: '42 bước cả lớp đôi (w)',
  },
  '5x5': {
    id: '5x5',
    name: '5×5×5',
    badge: '5×5',
    icon: '👑',
    color: '#FF4B4B',
    movesCount: 60,
    movesHint: '60 bước WCA chuyên nghiệp',
  },
};

export interface SolveTimeEntry {
  /** Raw solve time in milliseconds (excluding +2 penalty if rawTimeMs is stored separately, OR already including +2 if `timeIncludesPenalty` is true). */
  timeMs: number;
  penalty: SolvePenalty;
}

export interface SessionStats {
  count: number;
  validCount: number;
  dnfCount: number;
  bestMs: number | null;
  worstMs: number | null;
  meanMs: number | null;
  ao5Ms: number | 'DNF' | null;
  ao12Ms: number | 'DNF' | null;
}

const MODIFIERS = ['', "'", '2'] as const;
const OPPOSITE_FACE: Record<string, string> = {
  U: 'D',
  D: 'U',
  L: 'R',
  R: 'L',
  F: 'B',
  B: 'F',
};

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * arr.length);
  return arr[index] as T;
}

/**
 * Generates a WCA-style scramble string for 2x2, 3x3, 4x4, or 5x5 cubes.
 * Accepts an optional deterministic PRNG for unit testing.
 */
export function generateWCAScrambleForCube(
  type: WCACubeType,
  rng: () => number = Math.random
): string {
  if (type === '2x2') {
    const faces = ['U', 'R', 'F'] as const;
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < WCA_CUBES['2x2'].movesCount; i++) {
      let f = pickRandom(faces, rng);
      while (f === last) {
        f = pickRandom(faces, rng);
      }
      last = f;
      res.push(`${f}${pickRandom(MODIFIERS, rng)}`);
    }
    return res.join(' ');
  }

  if (type === '4x4') {
    const faces = ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Rw', 'Fw'] as const;
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < WCA_CUBES['4x4'].movesCount; i++) {
      let f = pickRandom(faces, rng);
      while (f === last || (last.startsWith(f[0] ?? '') && f.length === last.length)) {
        f = pickRandom(faces, rng);
      }
      last = f;
      res.push(`${f}${pickRandom(MODIFIERS, rng)}`);
    }
    return res.join(' ');
  }

  if (type === '5x5') {
    const faces = ['U', 'D', 'L', 'R', 'F', 'B', 'Uw', 'Dw', 'Rw', 'Lw', 'Fw', 'Bw'] as const;
    const res: string[] = [];
    let last = '';
    for (let i = 0; i < WCA_CUBES['5x5'].movesCount; i++) {
      let f = pickRandom(faces, rng);
      while (f === last || (last.startsWith(f[0] ?? '') && f.length === last.length)) {
        f = pickRandom(faces, rng);
      }
      last = f;
      res.push(`${f}${pickRandom(MODIFIERS, rng)}`);
    }
    return res.join(' ');
  }

  // 3x3 WCA-style scramble: prevents repeating face or redundant opposite-axis sandwich (e.g. R L R)
  const faces = ['U', 'D', 'L', 'R', 'F', 'B'] as const;
  const res: string[] = [];
  let last = '';
  let secondLast = '';
  for (let i = 0; i < WCA_CUBES['3x3'].movesCount; i++) {
    let f = pickRandom(faces, rng);
    while (f === last || (f === secondLast && OPPOSITE_FACE[f] === last)) {
      f = pickRandom(faces, rng);
    }
    secondLast = last;
    last = f;
    res.push(`${f}${pickRandom(MODIFIERS, rng)}`);
  }
  return res.join(' ');
}

/**
 * Convenience helper for generating a 3x3 WCA scramble with customizable length.
 */
export function generateWCAScramble(length = 21, rng: () => number = Math.random): string {
  const faces = ['U', 'D', 'L', 'R', 'F', 'B'] as const;
  const res: string[] = [];
  let last = '';
  let secondLast = '';
  for (let i = 0; i < length; i++) {
    let f = pickRandom(faces, rng);
    while (f === last || (f === secondLast && OPPOSITE_FACE[f] === last)) {
      f = pickRandom(faces, rng);
    }
    secondLast = last;
    last = f;
    res.push(`${f}${pickRandom(MODIFIERS, rng)}`);
  }
  return res.join(' ');
}

/**
 * Computes effective solve time in milliseconds given raw timeMs and penalty.
 * Returns null for DNF.
 * Note: `timeMs` here is treated as the RAW solve duration (without +2 baked in).
 */
export function getEffectiveTimeMs(rawTimeMs: number, penalty: SolvePenalty): number | null {
  if (penalty === 'DNF') return null;
  if (penalty === '+2') return rawTimeMs + 2000;
  return rawTimeMs;
}

/**
 * Formats milliseconds into standard speedcubing notation (e.g. "12.34", "1:04.22", "14.34+", "DNF").
 */
export function formatSolveTime(ms: number | 'DNF' | null, penalty: SolvePenalty = 'none'): string {
  if (ms === null) return '-';
  if (ms === 'DNF' || penalty === 'DNF') return 'DNF';
  if (ms <= 0) return '0.00';

  const totalSec = ms / 1000;
  if (totalSec < 60) {
    const str = totalSec.toFixed(2);
    return penalty === '+2' ? `${str}+` : str;
  }

  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(2);
  const formatted = `${mins}:${secs.padStart(5, '0')}`;
  return penalty === '+2' ? `${formatted}+` : formatted;
}

/**
 * Computes official WCA trimmed Average of N (Ao5, Ao12, etc.) from the most recent N solves.
 * Expects `solves` ordered newest-first, where `timeMs` is raw time (without +2 baked in).
 * - If fewer than N solves exist, returns `null`.
 * - Drops best 5% (min 1) and worst 5% (min 1) — for N=5 and N=12 this drops 1 best & 1 worst.
 * - If more than `trimCount` DNFs occur in the window, returns `'DNF'`.
 */
export function calculateWCAAoN(
  solves: readonly SolveTimeEntry[],
  n: number
): number | 'DNF' | null {
  if (n < 3 || solves.length < n) return null;

  const windowSolves = solves.slice(0, n);
  const trimCount = Math.max(1, Math.ceil(n * 0.05));

  const effectiveTimes = windowSolves.map((s) => getEffectiveTimeMs(s.timeMs, s.penalty));
  const dnfCount = effectiveTimes.filter((t) => t === null).length;

  if (dnfCount > trimCount) {
    return 'DNF';
  }

  const sorted = [...effectiveTimes].sort((a, b) => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b;
  });

  const trimmed = sorted.slice(trimCount, n - trimCount);
  const sum = trimmed.reduce<number>((acc, t) => acc + (t ?? 0), 0);
  return Math.round(sum / trimmed.length);
}

export function calculateAo5(solves: readonly SolveTimeEntry[]): number | 'DNF' | null {
  return calculateWCAAoN(solves, 5);
}

export function calculateAo12(solves: readonly SolveTimeEntry[]): number | 'DNF' | null {
  return calculateWCAAoN(solves, 12);
}

/**
 * Computes comprehensive session statistics from solves ordered newest-first.
 */
export function calculateSessionStats(solves: readonly SolveTimeEntry[]): SessionStats {
  const effectiveValid: number[] = [];
  let dnfCount = 0;

  for (const s of solves) {
    const eff = getEffectiveTimeMs(s.timeMs, s.penalty);
    if (eff === null) {
      dnfCount += 1;
    } else {
      effectiveValid.push(eff);
    }
  }

  const bestMs = effectiveValid.length > 0 ? Math.min(...effectiveValid) : null;
  const worstMs = effectiveValid.length > 0 ? Math.max(...effectiveValid) : null;
  const meanMs =
    effectiveValid.length > 0
      ? Math.round(effectiveValid.reduce((acc, v) => acc + v, 0) / effectiveValid.length)
      : null;

  return {
    count: solves.length,
    validCount: effectiveValid.length,
    dnfCount,
    bestMs,
    worstMs,
    meanMs,
    ao5Ms: calculateAo5(solves),
    ao12Ms: calculateAo12(solves),
  };
}

/**
 * Returns true if the candidate solve strictly beats all previous valid solves.
 */
export function isPersonalBest(
  candidate: SolveTimeEntry,
  previousSolves: readonly SolveTimeEntry[]
): boolean {
  const candidateEff = getEffectiveTimeMs(candidate.timeMs, candidate.penalty);
  if (candidateEff === null) return false;

  const previousValid = previousSolves
    .map((s) => getEffectiveTimeMs(s.timeMs, s.penalty))
    .filter((t): t is number => t !== null);

  if (previousValid.length === 0) return false;
  return candidateEff < Math.min(...previousValid);
}
