import { describe, expect, it } from 'vitest';
import { type Vec3Int, type Vec3Like, resolveMoveFromSurfaceDrag } from './dragMath';
import { parseMove } from './moveParser';

const FACE_F: Vec3Int = { x: 0, y: 0, z: 1 };
const FACE_B: Vec3Int = { x: 0, y: 0, z: -1 };
const FACE_U: Vec3Int = { x: 0, y: 1, z: 0 };
const FACE_D: Vec3Int = { x: 0, y: -1, z: 0 };
const FACE_R: Vec3Int = { x: 1, y: 0, z: 0 };
const FACE_L: Vec3Int = { x: -1, y: 0, z: 0 };

describe('resolveMoveFromSurfaceDrag', () => {
  describe('outer face drags (U, D, R, L, F, B and primes)', () => {
    it('resolves U and U-prime from front and right face drags on top layer', () => {
      // Top-front cubie dragged left (-X) -> U; dragged right (+X) -> U'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 1, z: 1 }, { x: -1, y: 0, z: 0 })).toBe(
        'U'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 1, z: 1 }, { x: 1, y: 0, z: 0 })).toBe(
        "U'"
      );

      // Top-right cubie dragged forward (+Z) -> U; dragged back (-Z) -> U'
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        'U'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: -1 })).toBe(
        "U'"
      );
    });

    it('resolves D and D-prime from front and left face drags on bottom layer', () => {
      // Bottom-front cubie dragged right (+X) -> D; dragged left (-X) -> D'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: -1, z: 1 }, { x: 1, y: 0, z: 0 })).toBe(
        'D'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: -1, z: 1 }, { x: -1, y: 0, z: 0 })).toBe(
        "D'"
      );

      // Bottom-left cubie dragged forward (+Z) -> D; dragged back (-Z) -> D'
      expect(resolveMoveFromSurfaceDrag(FACE_L, { x: -1, y: -1, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        'D'
      );
      expect(
        resolveMoveFromSurfaceDrag(FACE_L, { x: -1, y: -1, z: 0 }, { x: 0, y: 0, z: -1 })
      ).toBe("D'");
    });

    it('resolves R and R-prime from front and top face drags on right layer', () => {
      // Front-right cubie dragged up (+Y) -> R; dragged down (-Y) -> R'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 0, z: 1 }, { x: 0, y: 1, z: 0 })).toBe(
        'R'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 0, z: 1 }, { x: 0, y: -1, z: 0 })).toBe(
        "R'"
      );

      // Top-right cubie dragged back (-Z) -> R; dragged forward (+Z) -> R'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: -1 })).toBe(
        'R'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        "R'"
      );
    });

    it('resolves L and L-prime from front and top face drags on left layer', () => {
      // Front-left cubie dragged down (-Y) -> L; dragged up (+Y) -> L'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: -1, y: 0, z: 1 }, { x: 0, y: -1, z: 0 })).toBe(
        'L'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: -1, y: 0, z: 1 }, { x: 0, y: 1, z: 0 })).toBe(
        "L'"
      );

      // Top-left cubie dragged forward (+Z) -> L; dragged back (-Z) -> L'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: -1, y: 1, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        'L'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: -1, y: 1, z: 0 }, { x: 0, y: 0, z: -1 })).toBe(
        "L'"
      );
    });

    it('resolves F and F-prime from top and right face drags on front layer', () => {
      // Top-front cubie dragged right (+X) -> F; dragged left (-X) -> F'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 1 }, { x: 1, y: 0, z: 0 })).toBe(
        'F'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 1 }, { x: -1, y: 0, z: 0 })).toBe(
        "F'"
      );

      // Right-front cubie dragged down (-Y) -> F; dragged up (+Y) -> F'
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 1 }, { x: 0, y: -1, z: 0 })).toBe(
        'F'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 1 }, { x: 0, y: 1, z: 0 })).toBe(
        "F'"
      );
    });

    it('resolves B and B-prime from top and bottom face drags on back layer', () => {
      // Top-back cubie dragged left (-X) -> B; dragged right (+X) -> B'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: -1 }, { x: -1, y: 0, z: 0 })).toBe(
        'B'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: -1 }, { x: 1, y: 0, z: 0 })).toBe(
        "B'"
      );

      // Bottom-back cubie dragged right (+X) -> B; dragged left (-X) -> B'
      expect(resolveMoveFromSurfaceDrag(FACE_D, { x: 0, y: -1, z: -1 }, { x: 1, y: 0, z: 0 })).toBe(
        'B'
      );
      expect(
        resolveMoveFromSurfaceDrag(FACE_D, { x: 0, y: -1, z: -1 }, { x: -1, y: 0, z: 0 })
      ).toBe("B'");
    });

    it('resolves moves consistently from the back face', () => {
      // Back-top cubie dragged right (+X) -> U; dragged left (-X) -> U'
      expect(resolveMoveFromSurfaceDrag(FACE_B, { x: 0, y: 1, z: -1 }, { x: 1, y: 0, z: 0 })).toBe(
        'U'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_B, { x: 0, y: 1, z: -1 }, { x: -1, y: 0, z: 0 })).toBe(
        "U'"
      );
    });
  });

  describe('middle slice drags (M, E, S and primes)', () => {
    it('resolves M and M-prime (follows L direction)', () => {
      // Front center dragged down (-Y) -> M; dragged up (+Y) -> M'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 0, z: 1 }, { x: 0, y: -1, z: 0 })).toBe(
        'M'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 0, z: 1 }, { x: 0, y: 1, z: 0 })).toBe(
        "M'"
      );

      // Up center dragged forward (+Z) -> M; dragged back (-Z) -> M'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        'M'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 })).toBe(
        "M'"
      );
    });

    it('resolves E and E-prime (follows D direction)', () => {
      // Front center dragged right (+X) -> E; dragged left (-X) -> E'
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 0 })).toBe(
        'E'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_F, { x: 0, y: 0, z: 1 }, { x: -1, y: 0, z: 0 })).toBe(
        "E'"
      );

      // Right center dragged back (-Z) -> E; dragged forward (+Z) -> E'
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: -1 })).toBe(
        'E'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 1 })).toBe(
        "E'"
      );
    });

    it('resolves S and S-prime (follows F direction)', () => {
      // Up center dragged right (+X) -> S; dragged left (-X) -> S'
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 })).toBe(
        'S'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 0 }, { x: -1, y: 0, z: 0 })).toBe(
        "S'"
      );

      // Right center dragged down (-Y) -> S; dragged up (+Y) -> S'
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 0 }, { x: 0, y: -1, z: 0 })).toBe(
        'S'
      );
      expect(resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 })).toBe(
        "S'"
      );
    });
  });

  describe('projection, dominant axis, and degenerate inputs', () => {
    it('ignores normal component and selects dominant tangent axis on diagonal drags', () => {
      // Strong normal component (+Z = 10) plus diagonal tangent (-0.8 X, 0.25 Y) -> dominant -X -> U
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: -0.8, y: 0.25, z: 10 })
      ).toBe('U');

      // Dominant +Y over -X on front-right cubie -> R
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: -0.3, y: 0.9, z: -5 })
      ).toBe('R');
    });

    it('returns null for zero or tiny drags', () => {
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: 0, y: 0, z: 0 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: 1e-8, y: -1e-8, z: 1e-8 })
      ).toBeNull();
    });

    it('returns null for drags parallel to faceNormal', () => {
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: 0, y: 0, z: 5 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: 0, y: 0, z: -3.5 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag(FACE_U, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag(FACE_R, { x: 1, y: 0, z: 0 }, { x: -4, y: 0, z: 0 })
      ).toBeNull();
    });

    it('returns null for non-finite drag vectors or invalid face normals', () => {
      expect(
        resolveMoveFromSurfaceDrag(FACE_F, { x: 1, y: 1, z: 1 }, { x: Number.NaN, y: 1, z: 0 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag(
          FACE_F,
          { x: 1, y: 1, z: 1 },
          { x: Number.POSITIVE_INFINITY, y: 0, z: 0 }
        )
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag({ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }, { x: 1, y: 0, z: 0 })
      ).toBeNull();
      expect(
        resolveMoveFromSurfaceDrag({ x: 1, y: 1, z: 0 }, { x: 1, y: 1, z: 1 }, { x: 0, y: 0, z: 1 })
      ).toBeNull();
    });
  });

  describe('CubeEngine / moveParser right-hand rule invariant', () => {
    it('matches parseMove axis, layer, and right-hand rotation sign for every face and tangent direction', () => {
      const normals: Vec3Int[] = [FACE_R, FACE_L, FACE_U, FACE_D, FACE_F, FACE_B];
      const unitAxes: Vec3Like[] = [
        { x: 1, y: 0, z: 0 },
        { x: -1, y: 0, z: 0 },
        { x: 0, y: 1, z: 0 },
        { x: 0, y: -1, z: 0 },
        { x: 0, y: 0, z: 1 },
        { x: 0, y: 0, z: -1 },
      ];
      const coords: (-1 | 0 | 1)[] = [-1, 0, 1];

      let verifiedCases = 0;

      for (const n of normals) {
        for (const u of unitAxes) {
          const dot = n.x * u.x + n.y * u.y + n.z * u.z;
          if (dot !== 0) continue;

          // Expected right-hand rotation vector omega = n x u
          const ox = n.y * u.z - n.z * u.y;
          const oy = n.z * u.x - n.x * u.z;
          const oz = n.x * u.y - n.y * u.x;
          const expectedAxis = ox !== 0 ? 'x' : oy !== 0 ? 'y' : 'z';
          const expectedRhSign = ox !== 0 ? ox : oy !== 0 ? oy : oz;

          for (const layer of coords) {
            const pos: Vec3Int = {
              x: expectedAxis === 'x' ? layer : n.x,
              y: expectedAxis === 'y' ? layer : n.y,
              z: expectedAxis === 'z' ? layer : n.z,
            };

            const token = resolveMoveFromSurfaceDrag(n, pos, u);
            expect(token).not.toBeNull();
            const parsed = parseMove(token ?? '');
            expect(parsed).not.toBeNull();
            if (!parsed) continue;

            expect(parsed.axis).toBe(expectedAxis);
            expect(parsed.layers).toEqual([layer]);
            expect(parsed.axisSign * parsed.quarterTurns).toBe(expectedRhSign);
            verifiedCases++;
          }
        }
      }

      // 6 faces * 4 tangent directions * 3 layers = 72 exhaustive combinations
      expect(verifiedCases).toBe(72);
    });
  });
});

