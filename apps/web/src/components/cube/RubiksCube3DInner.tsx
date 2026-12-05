'use client';

import { CubeEngine } from '@/components/cube/CubeEngine';
import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import type { CubeColorScheme, CubeFace, ParsedMove } from '@cubilingo/shared';
import { generateWCAScramble } from '@cubilingo/shared';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

export interface RubiksCube3DHandle {
  executeMove: (move: string) => boolean;
  playAlgorithm: (
    algorithm: string,
    onStep?: (move: ParsedMove, stepIndex: number, totalSteps: number) => void
  ) => ParsedMove[];
  reset: () => void;
}

export interface RubiksCube3DProps {
  size?: number;
  interactive?: boolean;
  autoRotateInitial?: boolean;
  bareMode?: boolean;
  highlightFace?: CubeFace | null;
  lessonId?: string;
  situation?: string;
  skin?: CubeColorScheme;
  onMove?: (move: ParsedMove) => void;
  onScrambleGenerated?: (moves: string[]) => void;
  className?: string;
}

const MANUAL_MOVES: readonly string[] = ['U', "U'", 'D', 'L', 'R', "R'", 'F', 'B'];

export const RubiksCube3DInner = forwardRef<RubiksCube3DHandle, RubiksCube3DProps>(
  function RubiksCube3DInner(
    {
      size = 260,
      interactive = true,
      autoRotateInitial = false,
      bareMode = false,
      highlightFace = null,
      lessonId,
      situation,
      skin = 'standard',
      onMove,
      onScrambleGenerated,
      className,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const engineRef = useRef<CubeEngine | null>(null);

    const [autoRotate, setAutoRotate] = useState(autoRotateInitial);
    const [isAnimating, setIsAnimating] = useState(false);
    const [scrambleSteps, setScrambleSteps] = useState<Array<{ id: string; token: string }>>([]);
    const [contextLost, setContextLost] = useState(false);

    // biome-ignore lint/correctness/useExhaustiveDependencies: engine lifecycle mounts once and updates reactively via dedicated setter effects
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const engine = new CubeEngine({
        container: el,
        interactive,
        autoRotate: autoRotateInitial,
        highlightFace,
        lessonId,
        situation,
        skin,
        onMoveComplete: (move) => {
          audioService.playSound('cubeTurn');
          onMove?.(move);
        },
        onQueueStateChange: setIsAnimating,
        onContextLost: () => setContextLost(true),
      });

      engineRef.current = engine;

      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    }, []);

    useEffect(() => {
      engineRef.current?.setAutoRotate(autoRotate);
    }, [autoRotate]);

    useEffect(() => {
      engineRef.current?.setInteractive(interactive);
    }, [interactive]);

    useEffect(() => {
      engineRef.current?.setHighlightFace(highlightFace);
    }, [highlightFace]);

    useEffect(() => {
      engineRef.current?.setSituation(lessonId ?? situation);
    }, [lessonId, situation]);

    useEffect(() => {
      engineRef.current?.setSkin(skin);
    }, [skin]);

    useImperativeHandle(
      ref,
      () => ({
        executeMove: (move: string) => engineRef.current?.executeMove(move) ?? false,
        playAlgorithm: (algorithm, onStep) =>
          engineRef.current?.playAlgorithm(algorithm, onStep) ?? [],
        reset: () => {
          setScrambleSteps([]);
          engineRef.current?.reset();
        },
      }),
      []
    );

    const handleScramble = () => {
      if (isAnimating) return;
      const recipe = generateWCAScramble(10);
      const tokens = recipe.split(' ');
      const nonce = Date.now().toString(36);
      setScrambleSteps(tokens.map((token, pos) => ({ id: `${nonce}-${pos}-${token}`, token })));
      onScrambleGenerated?.(tokens);
      engineRef.current?.playAlgorithm(recipe);
    };

    const handleReset = () => {
      setScrambleSteps([]);
      engineRef.current?.reset();
    };

    const canvasBox = (
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl',
          !bareMode && 'border-2 border-duo-card-light-border bg-[#0d171c]',
          className
        )}
        style={{ width: size, height: size, maxWidth: '100%' }}
      >
        <div
          ref={containerRef}
          aria-label="Khối Rubik 3D tương tác"
          className="size-full cursor-grab active:cursor-grabbing"
        />
        {contextLost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-duo-bg/90 p-4 text-center">
            <p className="font-display text-xs font-bold text-duo-orange">
              WebGL bị gián đoạn tạm thời
            </p>
            <TactileButton
              size="sm"
              variant="blue"
              onClick={() => {
                setContextLost(false);
                engineRef.current?.reset();
              }}
            >
              Khôi phục 3D
            </TactileButton>
          </div>
        )}
      </div>
    );

    if (bareMode) {
      return canvasBox;
    }

    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border-2 border-duo-card-border bg-duo-card p-5 tactile-card-shadow">
        {canvasBox}

        {interactive && (
          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <TactileButton
                size="sm"
                variant="blue"
                onClick={handleScramble}
                disabled={isAnimating}
              >
                <Shuffle className="size-3.5" />
                Xáo trộn
              </TactileButton>

              <TactileButton
                size="sm"
                variant="neutral"
                onClick={() => setAutoRotate((prev) => !prev)}
              >
                {autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                {autoRotate ? 'Tạm dừng' : 'Tự xoay'}
              </TactileButton>

              <TactileButton size="sm" variant="neutral" onClick={handleReset}>
                <RotateCcw className="size-3.5" />
                Đặt lại
              </TactileButton>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {MANUAL_MOVES.map((token) => (
                <TactileButton
                  key={token}
                  size="sm"
                  variant={highlightFace && token.startsWith(highlightFace) ? 'gold' : 'neutral'}
                  disabled={isAnimating}
                  onClick={() => engineRef.current?.executeMove(token)}
                  className="min-w-10 px-2.5 font-mono"
                >
                  {token}
                </TactileButton>
              ))}
            </div>

            {scrambleSteps.length > 0 && (
              <div className="flex w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-duo-border bg-duo-bg/70 p-3">
                {scrambleSteps.map((step) => (
                  <KeycapBadge key={step.id} size="sm" color="gold">
                    {step.token}
                  </KeycapBadge>
                ))}
              </div>
            )}

            <p className="text-center text-xs font-semibold text-duo-text-muted">
              Giữ chuột hoặc chạm trên khối để xoay góc nhìn 3D tự do
            </p>
          </div>
        )}
      </div>
    );
  }
);
