/**
 * WCA Notation Move Parser
 * Supports standard faces (U/D/L/R/F/B), wide moves (Uw/Rw/Fw/Dw/Lw/Bw & u/d/l/r/f/b),
 * slice moves (M/E/S), whole-cube rotations (x/y/z), and modifiers (CW, ', 2).
 * Pure TypeScript — consumed by 3D CubeEngine and Algorithm Gym.
 */

export type MoveKind = 'face' | 'wide' | 'slice' | 'rotation';
export type MoveBase =
  | 'U'
  | 'D'
  | 'L'
  | 'R'
  | 'F'
  | 'B'
  | 'Uw'
  | 'Dw'
  | 'Lw'
  | 'Rw'
  | 'Fw'
  | 'Bw'
  | 'M'
  | 'E'
  | 'S'
  | 'x'
  | 'y'
  | 'z';

export type MoveAxis = 'x' | 'y' | 'z';
export type MoveModifier = '' | "'" | '2';

export interface ParsedMove {
  /** Canonical WCA token, e.g. "R'", "Uw2", "M", "x'" */
  notation: string;
  /** Canonical base symbol, e.g. "R", "Uw", "M", "x" */
  base: MoveBase;
  kind: MoveKind;
  axis: MoveAxis;
  /** Number of 90-degree clockwise turns relative to standard WCA face orientation: 1 (90°), -1 (-90°), or 2 (180°). */
  quarterTurns: 1 | -1 | 2;
  modifier: MoveModifier;
  /** Layer indices on a 3x3x3 cube (-1, 0, 1) along `axis` affected by this move. */
  layers: readonly (-1 | 0 | 1)[];
  /** Sign multiplier (+1 or -1) converting WCA clockwise direction into right-handed Three.js axis rotation. */
  axisSign: 1 | -1;
}

interface BaseDefinition {
  base: MoveBase;
  kind: MoveKind;
  axis: MoveAxis;
  layers: readonly (-1 | 0 | 1)[];
  /** Right-handed rotation sign for a standard WCA clockwise (+90°) turn. */
  axisSign: 1 | -1;
}

const BASE_DEFINITIONS: Record<MoveBase, BaseDefinition> = {
  // Standard outer faces
  R: { base: 'R', kind: 'face', axis: 'x', layers: [1], axisSign: -1 },
  L: { base: 'L', kind: 'face', axis: 'x', layers: [-1], axisSign: 1 },
  U: { base: 'U', kind: 'face', axis: 'y', layers: [1], axisSign: -1 },
  D: { base: 'D', kind: 'face', axis: 'y', layers: [-1], axisSign: 1 },
  F: { base: 'F', kind: 'face', axis: 'z', layers: [1], axisSign: -1 },
  B: { base: 'B', kind: 'face', axis: 'z', layers: [-1], axisSign: 1 },

  // Wide moves (2 layers)
  Rw: { base: 'Rw', kind: 'wide', axis: 'x', layers: [0, 1], axisSign: -1 },
  Lw: { base: 'Lw', kind: 'wide', axis: 'x', layers: [-1, 0], axisSign: 1 },
  Uw: { base: 'Uw', kind: 'wide', axis: 'y', layers: [0, 1], axisSign: -1 },
  Dw: { base: 'Dw', kind: 'wide', axis: 'y', layers: [-1, 0], axisSign: 1 },
  Fw: { base: 'Fw', kind: 'wide', axis: 'z', layers: [0, 1], axisSign: -1 },
  Bw: { base: 'Bw', kind: 'wide', axis: 'z', layers: [-1, 0], axisSign: 1 },

  // Middle slice moves (M follows L, E follows D, S follows F per WCA spec)
  M: { base: 'M', kind: 'slice', axis: 'x', layers: [0], axisSign: 1 },
  E: { base: 'E', kind: 'slice', axis: 'y', layers: [0], axisSign: 1 },
  S: { base: 'S', kind: 'slice', axis: 'z', layers: [0], axisSign: -1 },

  // Whole-cube rotations (x follows R, y follows U, z follows F per WCA spec)
  x: { base: 'x', kind: 'rotation', axis: 'x', layers: [-1, 0, 1], axisSign: -1 },
  y: { base: 'y', kind: 'rotation', axis: 'y', layers: [-1, 0, 1], axisSign: -1 },
  z: { base: 'z', kind: 'rotation', axis: 'z', layers: [-1, 0, 1], axisSign: -1 },
};

const LOWERCASE_WIDE_MAP: Record<string, MoveBase> = {
  u: 'Uw',
  d: 'Dw',
  l: 'Lw',
  r: 'Rw',
  f: 'Fw',
  b: 'Bw',
};

const MOVE_REGEX = /^([UDLRFB]w?|[udlrfb]|[MES]|[xyz])(2'|'2|2|'|’)?$/;

/**
 * Parses a single WCA move token (e.g. "R'", "Uw2", "r", "M'", "x2").
 * Returns `null` if the token is invalid.
 */
export function parseMove(rawToken: string): ParsedMove | null {
  const token = rawToken.trim();
  if (!token) return null;

  const match = MOVE_REGEX.exec(token);
  if (!match) return null;

  const rawBase = match[1];
  const rawMod = match[2] ?? '';
  if (!rawBase) return null;

  const canonicalBase = (LOWERCASE_WIDE_MAP[rawBase] ?? rawBase) as MoveBase;
  const def = BASE_DEFINITIONS[canonicalBase];
  if (!def) return null;

  let modifier: MoveModifier = '';
  let quarterTurns: 1 | -1 | 2 = 1;

  if (rawMod === '2' || rawMod === "2'" || rawMod === "'2") {
    modifier = '2';
    quarterTurns = 2;
  } else if (rawMod === "'" || rawMod === '’') {
    modifier = "'";
    quarterTurns = -1;
  }

  return {
    notation: `${def.base}${modifier}`,
    base: def.base,
    kind: def.kind,
    axis: def.axis,
    quarterTurns,
    modifier,
    layers: def.layers,
    axisSign: def.axisSign,
  };
}

/**
 * Parses a full WCA algorithm or trigger string (e.g. "(R U R' U') R' F R2 U' R'").
 * Parentheses and commas used for finger-trick grouping are ignored.
 * Throws if an unrecognized token is encountered when `strict` is true (default: false).
 */
export function parseAlgorithm(input: string, options?: { strict?: boolean }): ParsedMove[] {
  const cleaned = input.replace(/[(),[\]]/g, ' ').trim();
  if (!cleaned) return [];

  const tokens = cleaned.split(/\s+/);
  const parsed: ParsedMove[] = [];

  for (const token of tokens) {
    const move = parseMove(token);
    if (move) {
      parsed.push(move);
    } else if (options?.strict) {
      throw new Error(`Invalid WCA move token: "${token}"`);
    }
  }

  return parsed;
}

/**
 * Returns the inverse of a single ParsedMove (R -> R', R' -> R, R2 -> R2).
 */
export function invertMove(move: ParsedMove): ParsedMove {
  if (move.quarterTurns === 2) {
    return { ...move };
  }
  const nextTurns: 1 | -1 = move.quarterTurns === 1 ? -1 : 1;
  const nextModifier: MoveModifier = nextTurns === -1 ? "'" : '';
  return {
    ...move,
    quarterTurns: nextTurns,
    modifier: nextModifier,
    notation: `${move.base}${nextModifier}`,
  };
}

/**
 * Returns the reversed and inverted move sequence for a given algorithm.
 */
export function invertAlgorithm(moves: readonly ParsedMove[]): ParsedMove[] {
  return [...moves].reverse().map(invertMove);
}

/**
 * Serializes a list of ParsedMoves back into canonical space-separated WCA notation.
 */
export function formatAlgorithm(moves: readonly ParsedMove[]): string {
  return moves.map((m) => m.notation).join(' ');
}
