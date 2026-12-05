'use client';

import { RubiksCube3DCanvas } from '@/components/cube/RubiksCube3DCanvas';
import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/stores/useUIStore';
import { getProgressToNextLevel } from '@cubilingo/shared';
import {
  ArrowRight,
  Award,
  BookOpen,
  Flame,
  Gem,
  Map as MapIcon,
  Sparkles,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import Link from 'next/link';

const RECOMMENDED_ALGOS = [
  { title: "Sexy Move (R U R' U')", unit: 'F2L Cơ Bản', xp: 20, tag: 'F2L' },
  { title: "Sune OLL (R U R' U R U2 R')", unit: 'OLL 27', xp: 25, tag: 'OLL' },
  { title: 'T-Perm PLL', unit: 'PLL Chuẩn', xp: 30, tag: 'PLL' },
] as const;

const WEEK_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { activeCubeSkin } = useUIStore();

  const totalXP = user?.totalXP ?? 0;
  const levelProgress = getProgressToNextLevel(totalXP);
  const streak = user?.streak ?? 0;

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Mascot Hero Banner */}
      <TactileCard className="p-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex max-w-xl flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-duo-blue/40 bg-duo-blue/15 px-3 py-1 font-display text-[11px] font-extrabold text-duo-blue">
                <Award className="size-3.5" />
                Cấp {levelProgress.level} Speedcuber
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-duo-gold/40 bg-duo-gold/15 px-3 py-1 font-display text-[11px] font-extrabold text-duo-gold">
                <Zap className="size-3.5 fill-current" />
                {totalXP.toLocaleString('vi-VN')} KN
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-duo-green/40 bg-duo-green/15 px-3 py-1 font-display text-[11px] font-extrabold text-duo-green">
                <span className="size-2 rounded-full bg-duo-green" />
                CubiLingo 3D Ready
              </span>
            </div>

            <h1 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
              {isAuthenticated && user
                ? `Chào mừng trở lại, ${user.username}!`
                : 'Chào mừng đến với CubiLingo 3D!'}
            </h1>

            <p className="text-sm font-semibold leading-relaxed text-duo-text-muted">
              {streak > 0 ? (
                <>
                  Bạn đang giữ chuỗi{' '}
                  <span className="font-extrabold text-duo-orange">{streak} ngày liên tục</span>.
                  Hoàn thành bài học hôm nay để giữ vững phong độ!
                </>
              ) : (
                'Bắt đầu chuỗi luyện tập CFOP 125 bài học 3D hoặc mở đồng hồ WCA để ghi nhận kỷ lục đầu tiên.'
              )}
            </p>

            {/* XP Level Bar */}
            <div className="mt-1 flex max-w-md flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="font-display tracking-wider text-duo-text-muted uppercase">
                  TIẾN TRÌNH CẤP {levelProgress.level}
                </span>
                <span className="text-white tabular-nums">
                  {levelProgress.currentLevelXP} / {levelProgress.xpPerLevel} KN lên Cấp{' '}
                  {levelProgress.level + 1}
                </span>
              </div>
              <ProgressCandyBar
                value={levelProgress.currentLevelXP}
                max={levelProgress.xpPerLevel}
                color="green"
                size="md"
                label="Tiến trình cấp độ"
              />
            </div>
          </div>

          {/* Mascot & Speech Bubble */}
          <div className="hidden flex-col items-center md:flex">
            <div className="relative mb-2 max-w-52 rounded-2xl border-2 border-duo-card-light-border bg-duo-card-light px-3.5 py-2.5 text-center">
              <p className="text-xs font-extrabold leading-snug text-white">
                Sẵn sàng chinh phục Sub-20s hôm nay chưa?
              </p>
              <span
                aria-hidden="true"
                className="absolute -bottom-2 left-1/2 size-3 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-duo-card-light-border bg-duo-card-light"
              />
            </div>
            <MascotAvatar variant="owl" size={104} priority />
          </div>
        </div>
      </TactileCard>

      {/* 2. Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* Left 2/3 Column */}
        <div className="flex flex-col gap-6 xl:col-span-2">
          {/* Continue Learning Card */}
          <TactileCard accentTop="green" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pt-1">
              <div>
                <p className="inline-flex items-center gap-1.5 font-display text-xs font-black tracking-wider text-duo-green uppercase">
                  <BookOpen className="size-3.5" />
                  Lộ Trình: CFOP Master 3x3
                </p>
                <h2 className="mt-1 font-display text-xl font-black text-white sm:text-2xl">
                  Phần 1, Cửa 1: Ký Hiệu &amp; Hoa Cúc Trắng
                </h2>
                <p className="mt-1 text-sm font-semibold text-duo-text-muted">
                  Khám phá 5 Phần • 25 Cửa • 125 Bài học tương tác 3D chuẩn tốc độ.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-duo-green bg-duo-green/15 px-3 py-1 font-display text-xs font-black text-duo-green">
                <Sparkles className="size-3.5" />5 Phần CFOP
              </span>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border-2 border-duo-border bg-[#141f25] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                  Các bước xoay trọng tâm
                </span>
                <div className="flex items-center gap-1.5">
                  {['R', 'U', "R'", "U'"].map((move) => (
                    <KeycapBadge key={move} size="sm" color="gold">
                      {move}
                    </KeycapBadge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TactileButton variant="green" size="lg" asChild>
                <Link href="/learn">
                  Tiếp tục bài học
                  <ArrowRight className="size-4" />
                </Link>
              </TactileButton>
              <TactileButton variant="neutral" size="lg" asChild>
                <Link href="/lesson/1-2-1">
                  <MapIcon className="size-4 text-duo-blue" />
                  Thử bài học 3D Hoa Cúc
                </Link>
              </TactileButton>
            </div>
          </TactileCard>

          {/* Daily Goal + Quick Timer Row */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Daily Goal */}
            <TactileCard className="flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-duo-gold/15 text-duo-gold">
                    <Target className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      Mục Tiêu Ngày
                    </h3>
                    <p className="text-xs font-semibold text-duo-text-muted">
                      Hoàn thành để mở Rương Đá Quý
                    </p>
                  </div>
                </div>
                <span className="rounded-xl border border-duo-gold/40 bg-duo-gold/15 px-2.5 py-1 font-display text-xs font-black text-duo-gold">
                  50 KN
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-duo-border bg-[#141f25] p-3.5">
                <MascotAvatar variant="chest" size={44} />
                <p className="text-xs font-bold leading-relaxed text-duo-text-muted">
                  Mở khóa rương thưởng{' '}
                  <span className="font-extrabold text-duo-gold">+50 Gems &amp; +50 KN</span> sau
                  mỗi cửa học CFOP.
                </p>
              </div>

              <TactileButton variant="gold" size="md" fullWidth asChild>
                <Link href="/learn">Xem nhiệm vụ hôm nay</Link>
              </TactileButton>
            </TactileCard>

            {/* Quick Timer */}
            <TactileCard className="flex flex-col justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-duo-blue/15 text-duo-blue">
                  <Timer className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-extrabold text-white">
                    Đồng Hồ Bấm Giờ WCA
                  </h3>
                  <p className="text-xs font-semibold text-duo-text-muted">
                    2x2 • 3x3 • 4x4 • 5x5 + Quan sát 15s
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-duo-border bg-[#141f25] py-4 text-center">
                <p className="font-mono text-3xl font-black tracking-tight text-white tabular-nums">
                  0:00.00
                </p>
                <p className="mt-1 text-xs font-semibold text-duo-text-muted">
                  Giữ Space hoặc Chạm màn hình để bắt đầu
                </p>
              </div>

              <TactileButton variant="blue" size="md" fullWidth asChild>
                <Link href="/timer">
                  Mở phòng bấm giờ
                  <ArrowRight className="size-4" />
                </Link>
              </TactileButton>
            </TactileCard>
          </div>

          {/* Recommended Algorithms */}
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-lg font-extrabold text-white">
              Thuật Toán Gợi Ý Ôn Tập
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {RECOMMENDED_ALGOS.map((item) => (
                <Link
                  key={item.title}
                  href="/practice"
                  className="group cursor-pointer rounded-3xl border-2 border-duo-card-border bg-duo-card p-4 tactile-card-shadow transition-colors hover:border-duo-blue/60"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-lg border border-duo-blue/40 bg-duo-blue/15 px-2 py-0.5 font-display text-[10px] font-black text-duo-blue">
                      {item.tag}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-display text-xs font-extrabold text-duo-gold">
                      <Zap className="size-3 fill-current" />+{item.xp} KN
                    </span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-white group-hover:text-duo-blue">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-duo-text-muted">{item.unit}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1/3 Rail */}
        <div className="flex flex-col gap-6 xl:sticky xl:top-22">
          {/* Interactive 3D Sandbox Preview */}
          <TactileCard className="flex flex-col items-center gap-3 p-4">
            <div className="flex w-full items-center justify-between">
              <span className="font-display text-sm font-extrabold text-white">
                Khối Rubik 3D Tương Tác
              </span>
              <span className="rounded-lg bg-duo-green/15 px-2 py-0.5 font-display text-[10px] font-black text-duo-green uppercase">
                THREE.JS
              </span>
            </div>
            <RubiksCube3DCanvas
              size={220}
              autoRotateInitial={true}
              interactive={true}
              bareMode={false}
              skin={activeCubeSkin}
            />
          </TactileCard>

          {/* Streak Widget */}
          <TactileCard className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Flame className="size-5 fill-duo-orange text-duo-orange" />
              <h3 className="font-display text-base font-extrabold text-white">
                {streak > 0 ? `${streak} Ngày Chuỗi Kỷ Lục!` : 'Bắt đầu chuỗi Streak!'}
              </h3>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEK_DAYS.map((day, idx) => {
                const active = idx < Math.min(streak, 7);
                return (
                  <div key={day} className="flex flex-col items-center gap-1">
                    <span
                      className={`flex size-8 items-center justify-center rounded-full border-2 font-display text-xs font-black ${
                        active
                          ? 'border-duo-orange bg-duo-orange text-white'
                          : 'border-duo-border bg-duo-bg text-duo-text-subtle'
                      }`}
                    >
                      {active ? '✓' : day}
                    </span>
                    <span className="text-[10px] font-bold text-duo-text-muted">{day}</span>
                  </div>
                );
              })}
            </div>
          </TactileCard>

          {/* Leaderboard Snippet */}
          <TactileCard className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="size-5 text-duo-gold" />
                <h3 className="font-display text-base font-extrabold text-white">Giải Đấu Tuần</h3>
              </div>
              <Gem className="size-4 text-duo-blue" />
            </div>
            <p className="text-xs font-semibold text-duo-text-muted">
              Cạnh tranh KN hàng tuần cùng cộng đồng Speedcuber để thăng hạng lên Giải Đấu Kim
              Cương!
            </p>
            <TactileButton variant="neutral" size="sm" fullWidth asChild>
              <Link href="/leaderboard">
                Mở bảng xếp hạng
                <ArrowRight className="size-3.5 text-duo-blue" />
              </Link>
            </TactileButton>
          </TactileCard>
        </div>
      </div>
    </div>
  );
}
