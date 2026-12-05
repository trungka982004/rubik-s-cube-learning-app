'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAuth } from '@/hooks/useAuth';
import { type CfopPhaseSplit, type StatsRange, useSolveStatistics } from '@/hooks/useStatistics';
import { cn } from '@/lib/utils';
import { type WCACubeType, WCA_CUBES, WCA_CUBE_TYPES } from '@cubilingo/shared';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Box,
  CheckCircle2,
  Lock,
  Target,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { SolveDistributionChart } from './SolveDistributionChart';

const RANGE_OPTIONS: { value: StatsRange; label: string }[] = [
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'all', label: 'Tất cả' },
];

const CFOP_LABELS: Record<
  CfopPhaseSplit['phase'],
  { name: string; color: 'green' | 'orange' | 'blue' | 'gold'; textClass: string }
> = {
  CROSS: {
    name: '1. Cross (Dấu cộng trắng)',
    color: 'green',
    textClass: 'text-duo-green',
  },
  F2L: {
    name: '2. F2L (2 tầng đầu tiên)',
    color: 'orange',
    textClass: 'text-duo-orange',
  },
  OLL: {
    name: '3. OLL (Định hướng mặt vàng)',
    color: 'blue',
    textClass: 'text-duo-blue',
  },
  PLL: {
    name: '4. PLL (Hoán vị mặt vàng)',
    color: 'gold',
    textClass: 'text-duo-gold',
  },
};

function formatTimeMs(ms: number | 'DNF' | null | undefined): string {
  if (ms === null || ms === undefined) return '—';
  if (ms === 'DNF') return 'DNF';
  const totalSeconds = ms / 1000;
  if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = (totalSeconds % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
  }
  return `${totalSeconds.toFixed(2)}s`;
}

export function StatisticsView() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [cubeType, setCubeType] = useState<WCACubeType>('3x3');
  const [range, setRange] = useState<StatsRange>('30d');

  const statsQuery = useSolveStatistics(cubeType, range, isAuthenticated);
  const stats = statsQuery.data;
  const summary = stats?.summary;
  const hasSolves = (summary?.count ?? 0) > 0;

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6">
      {/* Header Banner */}
      <TactileCard
        accentTop="purple"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-purple/50 bg-duo-purple/15 text-duo-purple-light">
            <BarChart3 className="size-8" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              Phân Tích &amp; Thống Kê Giải Rubik
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-duo-text-muted">
              Theo dõi PB, Ao5, Ao12, biểu đồ phân phối tốc độ, CFOP và lời khuyên từ AI Coach.
            </p>
          </div>
        </div>

        <TactileButton asChild variant="green" size="md" className="self-start sm:self-center">
          <Link href="/timer">
            Bấm giờ ngay
            <ArrowRight className="size-4" />
          </Link>
        </TactileButton>
      </TactileCard>

      {/* Filter Controls: Cube Type + Time Range */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <fieldset
          className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1.5"
          aria-label="Chọn loại khối Rubik"
        >
          {WCA_CUBE_TYPES.map((type) => {
            const cfg = WCA_CUBES[type];
            const active = cubeType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setCubeType(type)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 font-display text-xs font-extrabold uppercase tracking-wider transition-all',
                  active
                    ? 'bg-duo-blue/20 text-duo-blue shadow-[0_3px_0_#1899d6]'
                    : 'text-duo-text-muted hover:text-white'
                )}
              >
                <span aria-hidden="true">{cfg.icon}</span>
                {cfg.badge}
              </button>
            );
          })}
        </fieldset>

        <fieldset
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1.5 self-start sm:self-auto"
          aria-label="Chọn khoảng thời gian"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRange(opt.value)}
                className={cn(
                  'cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-extrabold uppercase tracking-wider transition-all',
                  active
                    ? 'bg-duo-purple/20 text-duo-purple-light shadow-[0_3px_0_#7e22ce]'
                    : 'text-duo-text-muted hover:text-white'
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </fieldset>
      </div>

      {/* Guest Gate */}
      {!authLoading && !isAuthenticated ? (
        <TactileCard className="flex flex-col items-center gap-4 py-14 text-center">
          <MascotAvatar variant="lilyPhone" size={112} />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-extrabold text-white">
              Đăng nhập để xem biểu đồ phân tích WCA
            </h2>
            <p className="max-w-md text-sm font-semibold text-duo-text-muted">
              Đồng bộ lịch sử bấm giờ từ Speed Timer lên tài khoản để theo dõi PB, Ao5, Ao12 và nhận
              phân tích từ Huấn luyện viên AI.
            </p>
          </div>
          <TactileButton asChild variant="green" size="md">
            <Link href="/login">Đăng nhập ngay</Link>
          </TactileButton>
        </TactileCard>
      ) : statsQuery.isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {['s1', 's2', 's3', 's4'].map((k) => (
              <div
                key={k}
                className="h-32 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card"
              />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card lg:col-span-8" />
            <div className="h-80 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card lg:col-span-4" />
          </div>
        </div>
      ) : !hasSolves ? (
        /* Clean Empty State when 0 solves exist */
        <TactileCard className="flex flex-col items-center gap-5 py-14 text-center">
          <MascotAvatar variant="cuber" size={120} />
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-extrabold text-white">
              Chưa có lượt giải {WCA_CUBES[cubeType].name} nào trong khoảng thời gian này
            </h2>
            <p className="max-w-md text-sm font-semibold text-duo-text-muted">
              Hãy mở Speed Timer WCA và hoàn thành ít nhất 5 lượt giải để xem kỷ lục PB, Ao5, Ao12,
              biểu đồ phân phối thời gian và lời khuyên AI Coach!
            </p>
          </div>
          <TactileButton asChild variant="green" size="lg">
            <Link href="/timer">
              <Timer className="size-4" />
              Mở Speed Timer ngay
            </Link>
          </TactileButton>
        </TactileCard>
      ) : (
        <>
          {/* 4 Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <TactileCard accentTop="gold" className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                  Kỷ lục đơn (PB)
                </span>
                <Trophy className="size-4 text-duo-gold" />
              </div>
              <div className="font-display text-3xl font-extrabold text-duo-gold tabular-nums">
                {formatTimeMs(summary?.bestMs)}
              </div>
              <p className="text-xs font-bold text-duo-text-muted">
                Khối {WCA_CUBES[cubeType].name} • Tốt nhất
              </p>
            </TactileCard>

            <TactileCard accentTop="green" className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                  Trung bình Ao5
                </span>
                <Zap className="size-4 text-duo-green" />
              </div>
              <div className="font-display text-3xl font-extrabold text-duo-green tabular-nums">
                {formatTimeMs(summary?.ao5Ms)}
              </div>
              <p className="text-xs font-bold text-duo-text-muted">
                {(summary?.count ?? 0) >= 5 ? '5 lượt giải gần nhất (WCA)' : 'Cần tối thiểu 5 lượt'}
              </p>
            </TactileCard>

            <TactileCard accentTop="blue" className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                  Trung bình Ao12
                </span>
                <Target className="size-4 text-duo-blue" />
              </div>
              <div className="font-display text-3xl font-extrabold text-duo-blue tabular-nums">
                {formatTimeMs(summary?.ao12Ms)}
              </div>
              <p className="text-xs font-bold text-duo-text-muted">
                {(summary?.count ?? 0) >= 12
                  ? '12 lượt giải gần nhất (WCA)'
                  : 'Cần tối thiểu 12 lượt'}
              </p>
            </TactileCard>

            <TactileCard accentTop="purple" className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                  Tổng lượt giải / Mean
                </span>
                <Box className="size-4 text-duo-purple-light" />
              </div>
              <div className="font-display text-3xl font-extrabold text-duo-purple-light tabular-nums">
                {(summary?.count ?? 0).toLocaleString('vi-VN')}
              </div>
              <p className="text-xs font-bold text-duo-text-muted">
                Mean: {formatTimeMs(summary?.meanMs)} • DNF: {summary?.dnfCount ?? 0}
              </p>
            </TactileCard>
          </div>

          {/* 2-Column Main Analytics Grid */}
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Main Column */}
            <div className="space-y-6 lg:col-span-8">
              {/* Recharts Distribution Chart */}
              <TactileCard className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-white">
                      Phân Phối Thời Gian Giải
                    </h2>
                    <p className="text-xs font-semibold text-duo-text-muted">
                      {summary?.validCount ?? 0} lượt giải hợp lệ ({WCA_CUBES[cubeType].name})
                    </p>
                  </div>
                  <span className="rounded-xl bg-duo-card-light px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                    {RANGE_OPTIONS.find((r) => r.value === range)?.label}
                  </span>
                </div>

                <SolveDistributionChart data={stats?.distribution ?? []} />
              </TactileCard>

              {/* CFOP 4-Phase Breakdown */}
              <TactileCard className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-white">
                      Chi Tiết 4 Giai Đoạn CFOP
                    </h2>
                    <p className="text-xs font-semibold text-duo-text-muted">
                      Cross • F2L • OLL • PLL so với mục tiêu Sub-12s chuẩn
                    </p>
                  </div>
                  {stats?.cfopSplits && (
                    <span className="rounded-xl bg-duo-blue/15 px-3 py-1 text-xs font-extrabold text-duo-blue">
                      Dựa trên {stats.cfopSplits.sampleCount} lượt có split
                    </span>
                  )}
                </div>

                {stats?.cfopSplits ? (
                  <div className="space-y-4">
                    {stats.cfopSplits.phases.map((p) => {
                      const meta = CFOP_LABELS[p.phase];
                      return (
                        <div key={p.phase} className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-extrabold text-white">{meta.name}</span>
                            <div className="flex items-center gap-2.5">
                              <span
                                className={cn(
                                  'font-display text-sm font-extrabold tabular-nums',
                                  meta.textClass
                                )}
                              >
                                {(p.avgMs / 1000).toFixed(2)}s
                              </span>
                              <span className="text-xs font-bold text-duo-text-muted">
                                (Mục tiêu &lt; {(p.targetMs / 1000).toFixed(1)}s)
                              </span>
                              <span
                                className={cn(
                                  'rounded-lg px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider',
                                  p.onTarget
                                    ? 'bg-duo-green/15 text-duo-green'
                                    : 'bg-duo-orange/15 text-duo-orange'
                                )}
                              >
                                {p.onTarget ? 'Đạt chuẩn ✓' : 'Cần luyện ⚠️'}
                              </span>
                            </div>
                          </div>
                          <ProgressCandyBar
                            value={p.pct}
                            max={100}
                            color={meta.color}
                            size="sm"
                            label={`Tỷ trọng thời gian ${meta.name}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-duo-border bg-duo-bg/60 p-5 text-center">
                    <p className="text-sm font-extrabold text-white">
                      Chưa có dữ liệu chia giai đoạn (CFOP Splits)
                    </p>
                    <p className="mt-1 text-xs font-semibold text-duo-text-muted">
                      Khi bạn ghi nhận lượt giải kèm thời gian từng bước Cross / F2L / OLL / PLL,
                      biểu đồ phân tích điểm nghẽn sẽ tự động hiển thị tại đây.
                    </p>
                  </div>
                )}
              </TactileCard>
            </div>

            {/* Right Column: AI Coach & Speed Milestones */}
            <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
              {/* AI Coach Insights */}
              <TactileCard accentTop="blue" className="space-y-4 border-[#26485c] bg-[#182b36]">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-duo-blue/20 text-duo-blue">
                    <Bot className="size-5" />
                  </div>
                  <h2 className="font-display text-base font-extrabold text-duo-blue">
                    Huấn Luyện Viên AI Cuber
                  </h2>
                </div>

                <div className="space-y-3">
                  {(stats?.coachInsights ?? []).map((tip) => (
                    <div
                      key={tip.title}
                      className="space-y-2 rounded-2xl border border-white/10 bg-black/25 p-4"
                    >
                      <h3 className="font-display text-xs font-extrabold text-duo-gold">
                        {tip.title}
                      </h3>
                      <p className="text-xs leading-relaxed font-semibold text-duo-text-body">
                        {tip.body}
                      </p>
                      <TactileButton asChild variant="blue" size="sm" fullWidth className="mt-2">
                        <Link href={tip.ctaRoute}>
                          Luyện tập ngay
                          <ArrowRight className="size-3.5" />
                        </Link>
                      </TactileButton>
                    </div>
                  ))}
                </div>
              </TactileCard>

              {/* Speed Milestones */}
              <TactileCard accentTop="gold" className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <Trophy className="size-5 text-duo-gold" />
                  <h2 className="font-display text-base font-extrabold text-white">
                    Cột Mốc Tốc Độ
                  </h2>
                </div>

                <div className="space-y-3">
                  {(stats?.milestones ?? []).map((m) => (
                    <div
                      key={m.id}
                      className={cn(
                        'flex items-center gap-3 rounded-2xl border px-3.5 py-2.5',
                        m.achieved
                          ? 'border-duo-gold/40 bg-duo-gold/10'
                          : 'border-duo-border bg-duo-bg/50 opacity-75'
                      )}
                    >
                      <div
                        className={cn(
                          'flex size-8 shrink-0 items-center justify-center rounded-xl',
                          m.achieved
                            ? 'bg-duo-gold/20 text-duo-gold'
                            : 'bg-duo-card-light text-duo-text-muted'
                        )}
                      >
                        {m.achieved ? (
                          <CheckCircle2 className="size-4" />
                        ) : (
                          <Lock className="size-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'truncate text-xs font-extrabold',
                            m.achieved ? 'text-white' : 'text-duo-text-muted'
                          )}
                        >
                          {m.label}
                        </p>
                        <p className="text-[11px] font-bold text-duo-text-muted">
                          {m.achieved ? 'Đã chinh phục! 🏆' : 'Mục tiêu tiếp theo'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </TactileCard>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
