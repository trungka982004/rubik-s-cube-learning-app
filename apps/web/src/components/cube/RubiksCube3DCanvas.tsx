'use client';

import type { RubiksCube3DProps } from '@/components/cube/RubiksCube3DInner';
import dynamic from 'next/dynamic';

function CubeLoadingSkeleton({ size = 260 }: { size?: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-2xl border-2 border-duo-border bg-[#0d171c]"
      style={{ width: size, height: size, maxWidth: '100%' }}
      aria-busy="true"
      aria-label="Đang tải khối Rubik 3D"
    >
      <div className="flex flex-col items-center gap-2">
        <div className="size-12 animate-pulse rounded-2xl border-2 border-duo-green/40 bg-duo-green/15" />
        <span className="font-display text-xs font-bold tracking-wider text-duo-text-muted uppercase">
          Đang tải 3D...
        </span>
      </div>
    </div>
  );
}

const DynamicRubiksCube3D = dynamic(
  () => import('@/components/cube/RubiksCube3DInner').then((mod) => mod.RubiksCube3DInner),
  {
    ssr: false,
    loading: () => <CubeLoadingSkeleton />,
  }
);

export function RubiksCube3DCanvas(props: RubiksCube3DProps) {
  return <DynamicRubiksCube3D {...props} />;
}

export type {
  CubeFaceSnapshot,
  RubiksCube3DHandle,
  RubiksCube3DProps,
} from '@/components/cube/RubiksCube3DInner';
