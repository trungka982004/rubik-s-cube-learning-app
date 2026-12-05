import { describe, expect, it } from 'vitest';
import {
  formatAlgorithm,
  invertAlgorithm,
  invertMove,
  parseAlgorithm,
  parseMove,
} from './moveParser';

describe('moveParser', () => {
  it('parses face, wide, lowercase wide, slice, and rotation moves', () => {
    expect(parseMove('R')).toMatchObject({
      notation: 'R',
      base: 'R',
      kind: 'face',
      axis: 'x',
      quarterTurns: 1,
      layers: [1],
    });
    expect(parseMove("U'")).toMatchObject({
      notation: "U'",
      base: 'U',
      quarterTurns: -1,
    });
    expect(parseMove('F2')).toMatchObject({
      notation: 'F2',
      base: 'F',
      quarterTurns: 2,
    });
    expect(parseMove("Rw'")).toMatchObject({
      notation: "Rw'",
      base: 'Rw',
      kind: 'wide',
      layers: [0, 1],
      quarterTurns: -1,
    });
    expect(parseMove('r2')).toMatchObject({
      notation: 'Rw2',
      base: 'Rw',
      kind: 'wide',
      quarterTurns: 2,
    });
    expect(parseMove("M'")).toMatchObject({
      notation: "M'",
      base: 'M',
      kind: 'slice',
      layers: [0],
      quarterTurns: -1,
    });
    expect(parseMove('x')).toMatchObject({
      notation: 'x',
      base: 'x',
      kind: 'rotation',
      layers: [-1, 0, 1],
      quarterTurns: 1,
    });
    expect(parseMove('INVALID')).toBeNull();
  });

  it('parses grouped finger-trick trigger algorithms and ignores parentheses', () => {
    const tPerm = "(R U R' U') (R' F R2 U') (R' U' R U) (R' F')";
    const moves = parseAlgorithm(tPerm, { strict: true });
    expect(moves).toHaveLength(14);
    expect(formatAlgorithm(moves)).toBe("R U R' U' R' F R2 U' R' U' R U R' F'");
  });

  it('throws on invalid tokens when strict mode is enabled', () => {
    expect(() => parseAlgorithm('R U BOGUS F', { strict: true })).toThrow(/Invalid WCA move/);
  });

  it('inverts single moves and full algorithms accurately', () => {
    const r = parseMove('R');
    if (!r) throw new Error('Expected valid move R');
    expect(invertMove(r).notation).toBe("R'");

    const r2 = parseMove('R2');
    if (!r2) throw new Error('Expected valid move R2');
    expect(invertMove(r2).notation).toBe('R2');

    const sune = parseAlgorithm("R U R' U R U2 R'");
    const inv = invertAlgorithm(sune);
    expect(formatAlgorithm(inv)).toBe("R U2 R' U' R U' R'");
  });
});
