'use client';

import type { CubeFaceSnapshot } from '@/components/cube/CubeEngine';
import { CubeNet2D } from '@/components/cube/CubeNet2D';
import type { RubiksCube3DHandle } from '@/components/cube/RubiksCube3DInner';
import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { ClientCube3D } from '@/components/features/lesson/ClientCube3D';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/useUIStore';
import type { CubeFace } from '@cubilingo/shared';
import { ArrowRight, Compass, Grid2x2, Layers, Play, RefreshCw, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';

interface FaceDef {
  code: CubeFace;
  name: string;
  vietnamese: string;
  colorName: string;
  hex: string;
  desc: string;
  opposite: string;
}

const FACES: readonly FaceDef[] = [
  {
    code: 'U',
    name: 'Up',
    vietnamese: 'Mặt Trên',
    colorName: 'Trắng / Vàng',
    hex: '#FACC15',
    desc: 'Mặt trên đỉnh của khối nhìn từ trực diện.',
    opposite: 'D (Down)',
  },
  {
    code: 'D',
    name: 'Down',
    vietnamese: 'Mặt Dưới (Đáy)',
    colorName: 'Vàng / Trắng',
    hex: '#F8FAFC',
    desc: 'Mặt đáy úp xuống dưới bàn.',
    opposite: 'U (Up)',
  },
  {
    code: 'R',
    name: 'Right',
    vietnamese: 'Mặt Phải',
    colorName: 'Đỏ',
    hex: '#EF4444',
    desc: 'Mặt bên tay phải của cuber.',
    opposite: 'L (Left)',
  },
  {
    code: 'L',
    name: 'Left',
    vietnamese: 'Mặt Trái',
    colorName: 'Cam',
    hex: '#F97316',
    desc: 'Mặt bên tay trái của cuber.',
    opposite: 'R (Right)',
  },
  {
    code: 'F',
    name: 'Front',
    vietnamese: 'Mặt Trước',
    colorName: 'Xanh Lá',
    hex: '#22C55E',
    desc: 'Mặt đối diện trực tiếp tầm mắt người xoay.',
    opposite: 'B (Back)',
  },
  {
    code: 'B',
    name: 'Back',
    vietnamese: 'Mặt Sau',
    colorName: 'Xanh Dương',
    hex: '#3B82F6',
    desc: 'Mặt phía sau lưng khuất tầm nhìn.',
    opposite: 'F (Front)',
  },
];

interface TriggerDef {
  name: string;
  notation: string;
  count: string;
  desc: string;
  tag: string;
}

const ESSENTIAL_TRIGGERS: readonly TriggerDef[] = [
  {
    name: 'Sexy Move',
    notation: "R U R' U'",
    count: '4 bước',
    desc: 'Thuật toán nền tảng quan trọng nhất thế giới Rubik. Lặp đúng 6 lần sẽ đưa khối trở lại trạng thái ban đầu!',
    tag: 'KINH ĐIỂN',
  },
  {
    name: 'Left Trigger',
    notation: "L' U' L U",
    count: '4 bước',
    desc: 'Bản sao đối xứng tay trái của Sexy Move, dùng chèn cặp góc hoặc cạnh F2L bên trái.',
    tag: 'TAY TRÁI',
  },
  {
    name: 'Sledgehammer',
    notation: "R' F R F'",
    count: '4 bước',
    desc: 'Chèn góc và định hướng cạnh vàng cực nhanh mà không cần xoay cả khối.',
    tag: 'NÂNG CAO',
  },
  {
    name: 'Sune (OLL 27)',
    notation: "R U R' U R U2 R'",
    count: '7 bước',
    desc: 'Phủ vàng toàn bộ mặt trên khi đã có dấu cộng vàng và 1 góc chuẩn (hình con cá).',
    tag: 'OLL',
  },
  {
    name: 'T-Perm (PLL)',
    notation: "R U R' U' R' F R2 U' R' U' R U R' F'",
    count: '14 bước',
    desc: 'Hoán vị 2 góc và 2 cạnh bên cạnh nhau. Thuật toán PLL phổ biến nhất trong mọi giải thi đấu!',
    tag: 'PLL',
  },
];

const CUBE_ROTATIONS = [
  {
    code: 'x',
    axis: 'Trục R',
    desc: 'Xoay cả khối theo chiều của mặt R (ngửa mặt trước lên trên).',
  },
  {
    code: 'y',
    axis: 'Trục U',
    desc: 'Xoay cả khối theo chiều của mặt U (quay ngang từ phải sang trái).',
  },
  {
    code: 'z',
    axis: 'Trục F',
    desc: 'Xoay cả khối theo chiều của mặt F (nghiêng khối sang phải).',
  },
];

const MIDDLE_SLICES = [
  { code: 'M', ref: 'Theo chiều L', desc: 'Lớp giữa nằm giữa R và L (kéo xuống trước mặt).' },
  { code: 'E', ref: 'Theo chiều D', desc: 'Lớp xích đạo nằm giữa U và D (xoay ngang ở giữa).' },
  { code: 'S', ref: 'Theo chiều F', desc: 'Lớp đứng nằm giữa F và B.' },
];

const OPPOSITE_PAIRS = [
  { a: 'Trắng', aHex: '#FFFFFF', b: 'Vàng', bHex: '#FACC15' },
  { a: 'Xanh Lá', aHex: '#22C55E', b: 'Xanh Dương', bHex: '#3B82F6' },
  { a: 'Đỏ', aHex: '#EF4444', b: 'Cam', bHex: '#F97316' },
];

export function ExploreHandbookView() {
  const activeSkin = useUIStore((s) => s.activeCubeSkin);
  const cubeRef = useRef<RubiksCube3DHandle | null>(null);
  const [activeFace, setActiveFace] = useState<FaceDef>(FACES[0] as FaceDef);
  const [playingTrigger, setPlayingTrigger] = useState<string | null>(null);
  const [faceSnapshot, setFaceSnapshot] = useState<CubeFaceSnapshot | null>(null);
  const [show2DNet, setShow2DNet] = useState(false);

  const handleFaceSelect = (face: FaceDef) => {
    audioService.playSound('click');
    setActiveFace(face);
    cubeRef.current?.executeMove(face.code);
  };

  const handleRunTrigger = (trigger: TriggerDef) => {
    if (!cubeRef.current || playingTrigger) return;
    setPlayingTrigger(trigger.name);
    const steps = cubeRef.current.playAlgorithm(trigger.notation, (_move, idx, total) => {
      if (idx === total - 1) {
        setTimeout(() => setPlayingTrigger(null), 350);
      }
    });
    if (steps.length === 0) {
      setPlayingTrigger(null);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-10">
      {/* Header Banner */}
      <TactileCard accentTop="blue">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-blue/40 bg-duo-blue/15 text-duo-blue">
              <Compass className="size-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Sổ Tay Ký Hiệu WCA & Fingertricks
              </h1>
              <p className="mt-1 text-sm font-semibold text-duo-text-muted">
                Bảng tra cứu quy ước chuẩn World Cube Association với mô phỏng Rubik 3D trực tiếp!
              </p>
            </div>
          </div>

          <TactileButton asChild variant="purple" size="md" className="shrink-0">
            <Link href="/practice">
              Luyện tập Gym
              <ArrowRight className="size-4" />
            </Link>
          </TactileButton>
        </div>
      </TactileCard>

      {/* 2-Column Responsive Layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Main Left Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {/* 1. 6 Faces Interactive Guide + Live 3D Cube */}
          <TactileCard>
            <div className="mb-4">
              <h2 className="font-display text-lg font-extrabold text-white">
                1. Quy Ước 6 Mặt Khối Rubik (WCA)
              </h2>
              <p className="text-xs font-semibold text-duo-text-muted">
                Nhấn từng mặt hoặc thử xoay X / X&apos; / X2 để xem trực tiếp trên khối 3D
              </p>
            </div>

            {/* 6 Face Tabs */}
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {FACES.map((face) => {
                const isActive = activeFace.code === face.code;
                return (
                  <button
                    key={face.code}
                    type="button"
                    onClick={() => handleFaceSelect(face)}
                    className={cn(
                      'flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 py-2.5 font-mono text-sm font-extrabold transition-all',
                      isActive
                        ? 'bg-duo-card-light text-white shadow-[0_3px_0_#141b20]'
                        : 'border-duo-border bg-duo-bg text-duo-text-muted hover:text-white'
                    )}
                    style={isActive ? { borderColor: face.hex } : undefined}
                  >
                    <span
                      className="size-3 rounded-full border border-black/30"
                      style={{ backgroundColor: face.hex }}
                    />
                    {face.code}
                  </button>
                );
              })}
            </div>

            {/* Active Face Detail + Live 3D Arena */}
            <div className="mt-4 grid grid-cols-1 items-center gap-5 rounded-3xl border-2 border-duo-border bg-duo-bg/75 p-4 md:grid-cols-12">
              <div className="space-y-3 md:col-span-7">
                <div className="flex items-center gap-3">
                  <div
                    className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-mono text-xl font-extrabold text-[#131F24]"
                    style={{ backgroundColor: activeFace.hex }}
                  >
                    {activeFace.code}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      Mặt {activeFace.code} • {activeFace.vietnamese} ({activeFace.name})
                    </h3>
                    <p className="text-xs font-bold text-duo-text-muted">
                      Màu chuẩn: {activeFace.colorName} • Đối diện: {activeFace.opposite}
                    </p>
                  </div>
                </div>

                <p className="text-sm font-semibold leading-relaxed text-duo-text-body">
                  {activeFace.desc}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <TactileButton
                    size="sm"
                    variant="green"
                    onClick={() => cubeRef.current?.executeMove(activeFace.code)}
                  >
                    Thử {activeFace.code} (90°)
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant="blue"
                    onClick={() => cubeRef.current?.executeMove(`${activeFace.code}'`)}
                  >
                    Thử {activeFace.code}&apos; (-90°)
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant="gold"
                    onClick={() => cubeRef.current?.executeMove(`${activeFace.code}2`)}
                  >
                    Thử {activeFace.code}2 (180°)
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant="neutral"
                    onClick={() => cubeRef.current?.reset()}
                  >
                    <RotateCcw className="size-3.5" />
                    Reset
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant={show2DNet ? 'gold' : 'neutral'}
                    onClick={() => setShow2DNet((prev) => !prev)}
                  >
                    <Grid2x2 className="size-3.5" />
                    2D Net
                  </TactileButton>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-2 md:col-span-5">
                <ClientCube3D
                  ref={cubeRef}
                  size={210}
                  bareMode
                  interactive
                  enableLayerDrag
                  situation="solved"
                  highlightFace={activeFace.code}
                  skin={activeSkin}
                  onStateChange={setFaceSnapshot}
                />
                <p className="text-center text-[11px] font-bold text-duo-text-muted">
                  Kéo mặt để xoay tầng • Kéo nền để xoay góc
                </p>
                {show2DNet && faceSnapshot && (
                  <CubeNet2D faces={faceSnapshot} highlightFace={activeFace.code} compact />
                )}
                {playingTrigger && (
                  <span className="rounded-full bg-duo-green/15 px-3 py-0.5 text-[11px] font-extrabold text-duo-green">
                    Đang mô phỏng: {playingTrigger}
                  </span>
                )}
              </div>
            </div>
          </TactileCard>

          {/* 2. Clockwise / Prime / Double Conventions */}
          <TactileCard>
            <h2 className="mb-4 font-display text-lg font-extrabold text-white">
              2. Chiều Xoay & Ký Hiệu Phẩy (Prime)
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  notation: 'X',
                  name: 'Xoay Thuận Chiều',
                  desc: 'Xoay 90° cùng chiều kim đồng hồ khi nhìn thẳng vào mặt đó.',
                  color: 'green' as const,
                },
                {
                  notation: "X'",
                  name: 'Xoay Ngược (Prime)',
                  desc: "Có dấu nháy đơn ' sau chữ cái: Xoay 90° ngược chiều kim đồng hồ.",
                  color: 'blue' as const,
                },
                {
                  notation: 'X2',
                  name: 'Xoay 180° (Double)',
                  desc: 'Xoay nửa vòng 180° (quay 2 lần theo bất kỳ chiều nào).',
                  color: 'gold' as const,
                },
              ].map((item) => (
                <div
                  key={item.notation}
                  className="flex flex-col gap-2.5 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-4"
                >
                  <KeycapBadge color={item.color} size="lg" className="w-fit">
                    {item.notation}
                  </KeycapBadge>
                  <h3 className="font-display text-sm font-extrabold text-white">{item.name}</h3>
                  <p className="text-xs font-semibold leading-relaxed text-duo-text-muted">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </TactileCard>

          {/* 3. 5 Essential Triggers with Live 3D Demo */}
          <TactileCard>
            <div className="mb-4">
              <h2 className="font-display text-lg font-extrabold text-white">
                3. 5 Bộ Trigger Thần Thánh Cần Thuộc Lòng
              </h2>
              <p className="text-xs font-semibold text-duo-text-muted">
                Nhấn &quot;Xem 3D&quot; để khối Rubik ở mục 1 tự động chạy minh họa từng bước!
              </p>
            </div>

            <div className="space-y-3">
              {ESSENTIAL_TRIGGERS.map((trigger) => (
                <div
                  key={trigger.name}
                  className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-duo-gold/15 px-2 py-0.5 font-display text-[10px] font-extrabold text-duo-gold uppercase">
                        {trigger.tag}
                      </span>
                      <h3 className="font-display text-base font-extrabold text-white">
                        {trigger.name}
                      </h3>
                      <span className="text-xs font-bold text-duo-text-muted">{trigger.count}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {trigger.notation.split(/\s+/).map((tok, i) => (
                        <KeycapBadge key={`${trigger.name}-${i}`} color="gold" size="sm">
                          {tok}
                        </KeycapBadge>
                      ))}
                    </div>

                    <p className="text-xs font-semibold leading-relaxed text-duo-text-muted">
                      {trigger.desc}
                    </p>
                  </div>

                  <TactileButton
                    size="sm"
                    variant="blue"
                    disabled={Boolean(playingTrigger)}
                    onClick={() => handleRunTrigger(trigger)}
                    className="shrink-0"
                  >
                    <Play className="size-3.5" />
                    {playingTrigger === trigger.name ? 'Đang chạy...' : 'Xem 3D'}
                  </TactileButton>
                </div>
              ))}
            </div>
          </TactileCard>
        </div>

        {/* Right Rail: Rotations, Slices, Opposite Color Rules */}
        <aside className="flex w-full shrink-0 flex-col gap-5 lg:w-[336px]">
          {/* Whole-Cube Rotations x / y / z */}
          <TactileCard>
            <div className="mb-3 flex items-center gap-2">
              <RefreshCw className="size-4 text-duo-blue" />
              <h3 className="font-display text-base font-extrabold text-white">
                Xoay cả khối (x, y, z)
              </h3>
            </div>
            <div className="space-y-2.5">
              {CUBE_ROTATIONS.map((rot) => (
                <div
                  key={rot.code}
                  className="flex items-start gap-3 rounded-2xl border border-duo-border bg-duo-bg/75 p-3"
                >
                  <KeycapBadge color="blue" size="md">
                    {rot.code}
                  </KeycapBadge>
                  <div>
                    <p className="font-display text-xs font-extrabold text-white">{rot.axis}</p>
                    <p className="mt-0.5 text-xs font-semibold text-duo-text-muted">{rot.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </TactileCard>

          {/* Middle Slices M / E / S */}
          <TactileCard>
            <div className="mb-3 flex items-center gap-2">
              <Layers className="size-4 text-duo-purple-light" />
              <h3 className="font-display text-base font-extrabold text-white">
                Xoay lớp giữa (M, E, S)
              </h3>
            </div>
            <div className="space-y-2.5">
              {MIDDLE_SLICES.map((slice) => (
                <div
                  key={slice.code}
                  className="flex items-start gap-3 rounded-2xl border border-duo-border bg-duo-bg/75 p-3"
                >
                  <KeycapBadge color="neutral" size="md">
                    {slice.code}
                  </KeycapBadge>
                  <div>
                    <p className="font-display text-xs font-extrabold text-white">{slice.ref}</p>
                    <p className="mt-0.5 text-xs font-semibold text-duo-text-muted">{slice.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </TactileCard>

          {/* Opposite Color Rules */}
          <TactileCard accentTop="gold">
            <h3 className="mb-3 font-display text-base font-extrabold text-white">
              Quy tắc màu đối diện chuẩn WCA
            </h3>
            <div className="space-y-2.5">
              {OPPOSITE_PAIRS.map((pair) => (
                <div
                  key={`${pair.a}-${pair.b}`}
                  className="flex items-center justify-between rounded-2xl border border-duo-border bg-duo-bg/75 px-3.5 py-2.5"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-white">
                    <span
                      className="size-4 rounded-md border border-black/30"
                      style={{ backgroundColor: pair.aHex }}
                    />
                    {pair.a}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-duo-text-muted">↔</span>
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-white">
                    {pair.b}
                    <span
                      className="size-4 rounded-md border border-black/30"
                      style={{ backgroundColor: pair.bHex }}
                    />
                  </span>
                </div>
              ))}
            </div>
          </TactileCard>
        </aside>
      </div>
    </div>
  );
}
