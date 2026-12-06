'use client';

import type { CubeFaceSnapshot } from '@/components/cube/CubeEngine';
import { cn } from '@/lib/utils';
import type { CubeFace } from '@cubilingo/shared';

export interface CubeNet2DProps {
  faces: CubeFaceSnapshot;
  highlightFace?: CubeFace | null;
  compact?: boolean;
  className?: string;
}

const FACE_TITLES: Record<CubeFace, string> = {
  U: 'Mặt Trên (U)',
  L: 'Mặt Trái (L)',
  F: 'Mặt Trước (F)',
  R: 'Mặt Phải (R)',
  B: 'Mặt Sau (B)',
  D: 'Mặt Dưới (D)',
};

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  // Relative perceived luminance
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

interface FaceGridProps {
  face: CubeFace;
  grid: string[][];
  isHighlighted: boolean;
  compact: boolean;
}

const FACE_CELLS = [
  { id: 'r0c0', row: 0, col: 0, isCenter: false },
  { id: 'r0c1', row: 0, col: 1, isCenter: false },
  { id: 'r0c2', row: 0, col: 2, isCenter: false },
  { id: 'r1c0', row: 1, col: 0, isCenter: false },
  { id: 'r1c1', row: 1, col: 1, isCenter: true },
  { id: 'r1c2', row: 1, col: 2, isCenter: false },
  { id: 'r2c0', row: 2, col: 0, isCenter: false },
  { id: 'r2c1', row: 2, col: 1, isCenter: false },
  { id: 'r2c2', row: 2, col: 2, isCenter: false },
] as const;

function FaceGrid({ face, grid, isHighlighted, compact }: FaceGridProps) {
  return (
    <div
      title={FACE_TITLES[face]}
      aria-label={FACE_TITLES[face]}
      className={cn(
        'grid grid-cols-3 rounded-lg bg-[#0b1318] transition-shadow',
        compact ? 'gap-[2px] p-1' : 'gap-[3px] p-1.5',
        isHighlighted
          ? 'ring-2 ring-duo-gold shadow-[0_0_12px_rgba(255,200,0,0.45)]'
          : 'ring-1 ring-white/10'
      )}
    >
      {FACE_CELLS.map((cell) => {
        const hex = grid[cell.row]?.[cell.col] ?? '#1e293b';
        const lightText = !isLightHex(hex);
        return (
          <div
            key={`${face}-${cell.id}`}
            className={cn(
              'flex items-center justify-center rounded-[4px] border border-black/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]',
              compact ? 'size-3.5' : 'size-5'
            )}
            style={{ backgroundColor: hex }}
          >
            {cell.isCenter && (
              <span
                className={cn(
                  'select-none font-mono font-black leading-none',
                  compact ? 'text-[8px]' : 'text-[10px]',
                  lightText ? 'text-white/95' : 'text-[#0f172a]/90'
                )}
              >
                {face}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function CubeNet2D({
  faces,
  highlightFace = null,
  compact = false,
  className,
}: CubeNet2DProps) {
  return (
    <div
      role="img"
      aria-label="Sơ đồ trải phẳng 2D của khối Rubik 3x3"
      className={cn(
        'inline-flex flex-col items-center rounded-2xl border-2 border-duo-border bg-[#131F24]',
        compact ? 'gap-1.5 p-2.5' : 'gap-2 p-3.5',
        className
      )}
    >
      <div
        className={cn(
          'grid grid-cols-4 grid-rows-3 place-items-center',
          compact ? 'gap-1' : 'gap-1.5'
        )}
      >
        {/* Row 1: U */}
        <div className="col-start-2 row-start-1">
          <FaceGrid
            face="U"
            grid={faces.U}
            isHighlighted={highlightFace === 'U'}
            compact={compact}
          />
        </div>

        {/* Row 2: L - F - R - B */}
        <div className="col-start-1 row-start-2">
          <FaceGrid
            face="L"
            grid={faces.L}
            isHighlighted={highlightFace === 'L'}
            compact={compact}
          />
        </div>
        <div className="col-start-2 row-start-2">
          <FaceGrid
            face="F"
            grid={faces.F}
            isHighlighted={highlightFace === 'F'}
            compact={compact}
          />
        </div>
        <div className="col-start-3 row-start-2">
          <FaceGrid
            face="R"
            grid={faces.R}
            isHighlighted={highlightFace === 'R'}
            compact={compact}
          />
        </div>
        <div className="col-start-4 row-start-2">
          <FaceGrid
            face="B"
            grid={faces.B}
            isHighlighted={highlightFace === 'B'}
            compact={compact}
          />
        </div>

        {/* Row 3: D */}
        <div className="col-start-2 row-start-3">
          <FaceGrid
            face="D"
            grid={faces.D}
            isHighlighted={highlightFace === 'D'}
            compact={compact}
          />
        </div>
      </div>
    </div>
  );
}
