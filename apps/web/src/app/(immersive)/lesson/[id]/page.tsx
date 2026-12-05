'use client';

import { RubiksCube3DCanvas } from '@/components/cube/RubiksCube3DCanvas';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useUIStore } from '@/stores/useUIStore';
import { type CubeFace, getCubeSituation } from '@cubilingo/shared';
import { Heart, X, Zap } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

const FACES: readonly CubeFace[] = ['U', 'D', 'F', 'B', 'R', 'L'];

export default function LessonPreviewPage() {
  const params = useParams<{ id: string }>();
  const lessonId = params?.id ?? '1-2-1';
  const situation = getCubeSituation(lessonId);
  const { activeCubeSkin } = useUIStore();

  const [highlightFace, setHighlightFace] = useState<CubeFace>(situation.highlightFace);

  return (
    <div className="flex min-h-dvh flex-col bg-duo-bg">
      {/* Top Bar */}
      <header className="border-b-2 border-duo-border bg-duo-bg px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center gap-4">
          <TactileButton variant="neutral" size="icon" aria-label="Quay lại lộ trình" asChild>
            <Link href="/learn">
              <X className="size-4" />
            </Link>
          </TactileButton>

          <ProgressCandyBar value={40} max={100} color="green" size="lg" className="flex-1" />

          <div className="flex items-center gap-3 font-display text-sm font-black">
            <span className="inline-flex items-center gap-1 text-duo-red">
              <Heart className="size-4 fill-current" />5
            </span>
            <span className="inline-flex items-center gap-1 text-duo-gold">
              <Zap className="size-4 fill-current" />
              +25
            </span>
          </div>
        </div>
      </header>

      {/* Immersive 3D Stage */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-6 px-4 py-6">
        <div className="text-center">
          <span className="rounded-full border border-duo-green/40 bg-duo-green/15 px-3 py-1 font-display text-xs font-black text-duo-green uppercase">
            BÀI HỌC 3D • {lessonId}
          </span>
          <h1 className="mt-3 font-display text-2xl font-black text-white">{situation.title}</h1>
          <p className="mt-1 text-sm font-semibold text-duo-text-muted">{situation.description}</p>
        </div>

        <TactileCard className="flex w-full flex-col items-center gap-5 p-6">
          <RubiksCube3DCanvas
            size={260}
            interactive={true}
            bareMode={true}
            lessonId={lessonId}
            highlightFace={highlightFace}
            skin={activeCubeSkin}
          />

          <div className="flex flex-wrap items-center justify-center gap-2">
            {FACES.map((face) => (
              <TactileButton
                key={face}
                size="sm"
                variant={highlightFace === face ? 'gold' : 'neutral'}
                onClick={() => setHighlightFace(face)}
                className="min-w-11 font-mono"
              >
                {face}
              </TactileButton>
            ))}
          </div>

          {situation.interactiveTip && (
            <p className="text-center text-xs font-bold text-duo-blue">
              {situation.interactiveTip}
            </p>
          )}
        </TactileCard>

        <p className="text-center text-xs font-semibold text-duo-text-muted">
          Khung 3D tương tác đã sẵn sàng — Hệ thống câu hỏi trắc nghiệm &amp; chấm điểm server-side
          sẽ được kết nối hoàn chỉnh ở Phase 4.
        </p>
      </main>
    </div>
  );
}
