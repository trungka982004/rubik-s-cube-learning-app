'use client';

import type { RubiksCube3DHandle, RubiksCube3DProps } from '@/components/cube/RubiksCube3DInner';
import type * as React from 'react';
import { forwardRef, useEffect, useState } from 'react';

type CubeComponentType = React.ForwardRefExoticComponent<
  RubiksCube3DProps & React.RefAttributes<RubiksCube3DHandle>
>;

export const ClientCube3D = forwardRef<RubiksCube3DHandle, RubiksCube3DProps>(
  function ClientCube3D(props, ref) {
    const [CubeComp, setCubeComp] = useState<CubeComponentType | null>(null);

    useEffect(() => {
      let active = true;
      void import('@/components/cube/RubiksCube3DInner').then((mod) => {
        if (active) {
          setCubeComp(() => mod.RubiksCube3DInner);
        }
      });
      return () => {
        active = false;
      };
    }, []);

    if (!CubeComp) {
      const size = props.size ?? 240;
      return (
        <div
          className="flex items-center justify-center rounded-2xl border-2 border-duo-border bg-[#0d171c]"
          style={{ width: size, height: size, maxWidth: '100%' }}
          aria-busy="true"
          aria-label="Đang tải khối Rubik 3D"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="size-10 animate-pulse rounded-2xl border-2 border-duo-green/40 bg-duo-green/15" />
            <span className="font-display text-xs font-bold tracking-wider text-duo-text-muted uppercase">
              Đang tải 3D...
            </span>
          </div>
        </div>
      );
    }

    return <CubeComp ref={ref} {...props} />;
  }
);
