/**
 * Pure-TypeScript 3D surface drag move resolution for a 3x3x3 Rubik's Cube.
 *
 * Projects a pointer drag vector in cube-local space onto the clicked face's
 * tangent plane, selects the dominant principal tangent axis `u`, and uses the
 * right-hand cross product `omega = faceNormal x u` to determine the exact WCA
 * move token matching `moveParser.ts` and `CubeEngine.ts`.
 */

import type { MoveAxis } from './moveParser';

export type Vec3Like = {
  x: number;
  y: number;
  z: number;
};

export type Vec3Int = {
  x: -1 | 0 | 1;
  y: -1 | 0 | 1;
  z: -1 | 0 | 1;
};

type LayerCoord = -1 | 0 | 1;
type RightHandTurn = -1 | 1;

interface LayerMoveSpec {
  base: string;
  /** Right-handed Three.js axis rotation sign for a standard WCA clockwise (+90°) turn. */
  axisSign: RightHandTurn;
}

/**
 * Mapping from (rotation axis, cubie layer coordinate) to the canonical WCA
 * single-layer move base and its right-hand axis sign.
 *
 * Must stay 100% aligned with `BASE_DEFINITIONS` in `./moveParser.ts` and
 * `CubeEngine.ts` (`targetAngle = move.axisSign * move.quarterTurns * (PI / 2)`).
 */
const AXIS_LAYER_MOVES: Record<MoveAxis, Record<LayerCoord, LayerMoveSpec>> = {
  x: {
    1: { base: 'R', axisSign: -1 },
    0: { base: 'M', axisSign: 1 },
    [-1]: { base: 'L', axisSign: 1 },
  },
  y: {
    1: { base: 'U', axisSign: -1 },
    0: { base: 'E', axisSign: 1 },
    [-1]: { base: 'D', axisSign: 1 },
  },
  z: {
    1: { base: 'F', axisSign: -1 },
    0: { base: 'S', axisSign: -1 },
    [-1]: { base: 'B', axisSign: 1 },
  },
};

const DRAG_EPSILON = 1e-6;

function isValidPrincipalUnitNormal(n: Vec3Int): boolean {
  const sumAbs = Math.abs(n.x) + Math.abs(n.y) + Math.abs(n.z);
  const sumSq = n.x * n.x + n.y * n.y + n.z * n.z;
  return sumAbs === 1 && sumSq === 1;
}

function isLayerCoord(value: number): value is LayerCoord {
  return value === -1 || value === 0 || value === 1;
}

/**
 * Resolves a single-layer WCA move token (e.g. `"U"`, `"R'"`, `"M"`, `"S'"`)
 * from a surface drag on a cubie face in cube-local coordinates.
 *
 * Returns `null` if the drag vector is zero/tiny, parallel to `faceNormal`,
 * non-finite, or if `faceNormal` / `cubiePosition` is invalid.
 */
export function resolveMoveFromSurfaceDrag(
  faceNormal: Vec3Int,
  cubiePosition: Vec3Int,
  localDragVector: Vec3Like
): string | null {
  if (!isValidPrincipalUnitNormal(faceNormal)) {
    return null;
  }

  if (
    !Number.isFinite(localDragVector.x) ||
    !Number.isFinite(localDragVector.y) ||
    !Number.isFinite(localDragVector.z)
  ) {
    return null;
  }

  // Project localDragVector onto the tangent plane perpendicular to faceNormal
  const dot =
    localDragVector.x * faceNormal.x +
    localDragVector.y * faceNormal.y +
    localDragVector.z * faceNormal.z;

  const tx = localDragVector.x - dot * faceNormal.x;
  const ty = localDragVector.y - dot * faceNormal.y;
  const tz = localDragVector.z - dot * faceNormal.z;

  const absX = Math.abs(tx);
  const absY = Math.abs(ty);
  const absZ = Math.abs(tz);

  if (Math.max(absX, absY, absZ) < DRAG_EPSILON) {
    return null;
  }

  // Pick dominant principal axis unit tangent vector u
  let ux: -1 | 0 | 1 = 0;
  let uy: -1 | 0 | 1 = 0;
  let uz: -1 | 0 | 1 = 0;

  if (absX >= absY && absX >= absZ) {
    ux = tx >= 0 ? 1 : -1;
  } else if (absY >= absX && absY >= absZ) {
    uy = ty >= 0 ? 1 : -1;
  } else {
    uz = tz >= 0 ? 1 : -1;
  }

  // Right-hand rotation axis & direction: omega = faceNormal x u
  // Rotating by +90° around omega moves faceNormal toward +u: (n x u) x n = u.
  const ox = faceNormal.y * uz - faceNormal.z * uy;
  const oy = faceNormal.z * ux - faceNormal.x * uz;
  const oz = faceNormal.x * uy - faceNormal.y * ux;

  let axis: MoveAxis;
  let quarterTurns: RightHandTurn;

  if (ox !== 0) {
    axis = 'x';
    quarterTurns = ox > 0 ? 1 : -1;
  } else if (oy !== 0) {
    axis = 'y';
    quarterTurns = oy > 0 ? 1 : -1;
  } else if (oz !== 0) {
    axis = 'z';
    quarterTurns = oz > 0 ? 1 : -1;
  } else {
    return null;
  }

  const layer = cubiePosition[axis];
  if (!isLayerCoord(layer)) {
    return null;
  }

  const spec = AXIS_LAYER_MOVES[axis][layer];
  // In CubeEngine: targetAngle = move.axisSign * move.quarterTurns * (PI / 2).
  // We need targetAngle === quarterTurns * (PI / 2), so:
  //   move.quarterTurns = quarterTurns * spec.axisSign
  const isClockwiseWca = quarterTurns === spec.axisSign;
  return isClockwiseWca ? spec.base : `${spec.base}'`;
}

