'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  type AdminActivityCubeType,
  type AdminActivityRange,
  type AdminUserRecentSolve,
  type AdminUserSolveTrendPoint,
  useAdminUserActivity,
  useDeleteAdminUserSolve,
} from '@/hooks/useAdmin';
import { cn } from '@/lib/utils';
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Gem,
  Heart,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  UserX,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const CUBE_TYPES: readonly AdminActivityCubeType[] = ['2x2', '3x3', '4x4', '5x5'];

const RANGE_OPTIONS: readonly { value: AdminActivityRange; label: string }[] = [
  { value: '7d', label: '7 ngày' },
  { value: '30d', label: '30 ngày' },
  { value: 'all', label: 'Tất cả' },
];

const LEAGUE_LABELS: Record<string, string> = {
  BRONZE: 'Đồng',
  SILVER: 'Bạc',
  GOLD: 'Vàng',
  SAPPHIRE: 'Sapphire',
  RUBY: 'Ruby',
  EMERALD: 'Ngọc lục bảo',
  AMETHYST: 'Thạch anh tím',
  PEARL: 'Ngọc trai',
  OBSIDIAN: 'Obsidian',
  DIAMOND: 'Kim cương',
};

const XP_SOURCE_LABELS: Record<string, string> = {
  LESSON: 'Hoàn thành bài học',
  QUEST: 'Nhiệm vụ ngày',
  ACHIEVEMENT: 'Huy hiệu thành tích',
  SOLVE: 'Bấm giờ WCA',
  DRILL: 'Luyện thuật toán',
  ADMIN_GRANT: 'Admin điều chỉnh',
  STREAK: 'Thưởng chuỗi ngày',
};

function formatSolveMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return '--';
  const totalSeconds = ms / 1000;
  if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = (totalSeconds % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
  }
  return `${totalSeconds.toFixed(2)}s`;
}

function formatDateTimeVi(iso: string | null | undefined): string {
  if (!iso) return 'Chưa có';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatDateOnlyVi(iso: string | null | undefined): string {
  if (!iso) return 'Chưa có';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

interface TrendTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: AdminUserSolveTrendPoint;
  }>;
}

function SolveTrendTooltip({ active, payload }: TrendTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-2xl border-2 border-duo-card-light-border bg-duo-card px-3.5 py-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
      <div className="flex items-center gap-2">
        <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
          Lượt #{point.index}
        </p>
        {point.isPb && (
          <span className="rounded-md border border-duo-gold/50 bg-duo-gold/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-gold">
            PB
          </span>
        )}
      </div>
      <p className="mt-1 font-display text-base font-black text-duo-blue tabular-nums">
        {formatSolveMs(point.timeMs)}
      </p>
      <p className="mt-0.5 text-[11px] font-semibold text-duo-text-muted">
        {formatDateTimeVi(point.solvedAt)}
      </p>
    </div>
  );
}

interface SimpleBarTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: { title?: string; completed?: number; total?: number };
  }>;
  label?: string;
  unit?: string;
}

function DarkBarTooltip({ active, payload, label, unit = '' }: SimpleBarTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const rowTitle = payload[0]?.payload?.title;

  return (
    <div className="rounded-2xl border-2 border-duo-card-light-border bg-duo-card px-3.5 py-2.5 shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
      <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
        {rowTitle ? `${label} — ${rowTitle}` : label}
      </p>
      <div className="mt-1.5 flex flex-col gap-1">
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="font-display text-sm font-extrabold tabular-nums"
            style={{ color: entry.color }}
          >
            {entry.name}: {(entry.value ?? 0).toLocaleString('vi-VN')}
            {unit}
          </p>
        ))}
      </div>
    </div>
  );
}

export function UserActivityView({ userId }: { userId: string }) {
  const [cubeType, setCubeType] = useState<AdminActivityCubeType>('3x3');
  const [range, setRange] = useState<AdminActivityRange>('30d');
  const [activeLogTab, setActiveLogTab] = useState<'lessons' | 'xp'>('lessons');
  const [solveToDelete, setSolveToDelete] = useState<AdminUserRecentSolve | null>(null);

  const activityQuery = useAdminUserActivity(userId, cubeType, range);
  const deleteSolveMutation = useDeleteAdminUserSolve(userId);

  const handleConfirmDeleteSolve = async () => {
    if (!solveToDelete) return;
    const targetId = solveToDelete.id;
    setSolveToDelete(null);
    await deleteSolveMutation.mutateAsync(targetId);
  };

  if (activityQuery.isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="h-10 w-44 animate-pulse rounded-2xl bg-duo-card" />
          <div className="h-10 w-28 animate-pulse rounded-2xl bg-duo-card" />
        </div>
        <TactileCard className="h-44 animate-pulse" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['k1', 'k2', 'k3', 'k4'].map((key) => (
            <TactileCard key={key} className="h-32 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TactileCard className="h-80 animate-pulse" />
          <TactileCard className="h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  if (activityQuery.isError || !activityQuery.data) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <TactileButton variant="neutral" size="sm" asChild>
            <Link href="/admin/users">
              <ArrowLeft className="size-4" />
              Quay lại danh sách
            </Link>
          </TactileButton>
        </div>
        <TactileCard accentTop="red" className="text-center">
          <p className="font-display text-lg font-extrabold text-white">
            Không thể tải dữ liệu hoạt động người dùng
          </p>
          <p className="mt-1 text-sm font-semibold text-duo-text-muted">
            Người dùng có thể không tồn tại hoặc kết nối máy chủ đang gián đoạn.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <TactileButton variant="blue" size="sm" onClick={() => void activityQuery.refetch()}>
              <RefreshCw className="size-4" />
              Thử lại
            </TactileButton>
          </div>
        </TactileCard>
      </div>
    );
  }

  const {
    user: profile,
    solveSummary,
    cubeBreakdown,
    solveTrend,
    solveDistribution,
    recentSolves,
    learningSummary,
    sectionProgress,
    recentLessons,
    recentXpTransactions,
  } = activityQuery.data;

  const breakdownMap = new Map(cubeBreakdown.map((item) => [item.cubeType, item]));

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TactileButton variant="neutral" size="sm" asChild>
          <Link href="/admin/users">
            <ArrowLeft className="size-4" />
            Quay lại danh sách người dùng
          </Link>
        </TactileButton>

        <TactileButton
          variant="neutral"
          size="sm"
          disabled={activityQuery.isFetching}
          onClick={() => void activityQuery.refetch()}
        >
          <RefreshCw className={cn('size-3.5', activityQuery.isFetching && 'animate-spin')} />
          Làm mới dữ liệu
        </TactileButton>
      </div>

      {/* User Profile Summary Card */}
      <TactileCard
        accentTop={profile.isBanned ? 'red' : profile.role === 'ADMIN' ? 'gold' : 'blue'}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex size-16 shrink-0 items-center justify-center rounded-3xl border-2 font-display text-2xl font-black shadow-[0_4px_0_rgba(0,0,0,0.3)]',
                profile.role === 'ADMIN'
                  ? 'border-duo-gold/60 bg-duo-gold/15 text-duo-gold'
                  : 'border-duo-blue/60 bg-duo-blue/15 text-duo-blue'
              )}
            >
              {(profile.displayName || profile.username).charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-xl font-black text-white sm:text-2xl">
                  {profile.displayName || profile.username}
                </h2>

                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-display text-[11px] font-black',
                    profile.role === 'ADMIN'
                      ? 'border-duo-gold/50 bg-duo-gold/15 text-duo-gold'
                      : 'border-duo-card-light-border bg-duo-card-light text-duo-text-muted'
                  )}
                >
                  {profile.role === 'ADMIN' ? (
                    <ShieldCheck className="size-3.5" />
                  ) : (
                    <Shield className="size-3.5" />
                  )}
                  {profile.role}
                </span>

                {profile.isPro && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-duo-gold/50 bg-duo-gold/15 px-2 py-0.5 font-display text-[11px] font-black text-duo-gold">
                    <Crown className="size-3.5" />
                    PRO
                  </span>
                )}

                {profile.isBanned && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-duo-red/50 bg-duo-red/15 px-2 py-0.5 font-display text-[11px] font-black text-duo-red">
                    <UserX className="size-3.5" />
                    Đang khóa
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm font-bold text-duo-text-muted">
                @{profile.username} • {profile.email}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-duo-text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-duo-blue" />
                  Tham gia:{' '}
                  <strong className="text-white">{formatDateOnlyVi(profile.createdAt)}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-duo-green" />
                  Hoạt động gần nhất:{' '}
                  <strong className="text-white">{formatDateTimeVi(profile.lastActiveDate)}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Gamification Stat Pills */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:w-auto">
            <div className="rounded-2xl border-2 border-duo-border bg-duo-bg/70 px-3 py-2">
              <p className="font-display text-[10px] font-black tracking-wider text-duo-text-muted uppercase">
                Cấp / XP
              </p>
              <p className="mt-0.5 font-display text-sm font-black text-duo-gold tabular-nums">
                Cấp {profile.level} • {profile.totalXp.toLocaleString('vi-VN')}
              </p>
            </div>

            <div className="rounded-2xl border-2 border-duo-border bg-duo-bg/70 px-3 py-2">
              <p className="font-display text-[10px] font-black tracking-wider text-duo-text-muted uppercase">
                Đá quý / Tim
              </p>
              <div className="mt-0.5 flex items-center gap-2.5 font-display text-sm font-black tabular-nums">
                <span className="inline-flex items-center gap-1 text-duo-blue">
                  <Gem className="size-3.5" />
                  {profile.gems.toLocaleString('vi-VN')}
                </span>
                <span className="inline-flex items-center gap-1 text-duo-red">
                  <Heart className="size-3.5" />
                  {profile.hearts}/5
                </span>
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border-2 border-duo-border bg-duo-bg/70 px-3 py-2 sm:col-span-1">
              <p className="font-display text-[10px] font-black tracking-wider text-duo-text-muted uppercase">
                Chuỗi / Giải đấu
              </p>
              <div className="mt-0.5 flex items-center gap-2.5 font-display text-sm font-black">
                <span className="inline-flex items-center gap-1 text-duo-orange tabular-nums">
                  <Flame className="size-3.5" />
                  {profile.currentStreak}d (max {profile.longestStreak}d)
                </span>
                <span className="truncate text-xs text-duo-purple">
                  {LEAGUE_LABELS[profile.leagueTier] ?? profile.leagueTier}
                </span>
              </div>
            </div>
          </div>
        </div>
      </TactileCard>

      {/* Filter Bar + 4 WCA Cube Breakdown Pills */}
      <TactileCard className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* 4 WCA Cube Summary Pills (interactive cubeType selector) */}
          <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CUBE_TYPES.map((type) => {
              const info = breakdownMap.get(type);
              const active = cubeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setCubeType(type)}
                  className={cn(
                    'flex cursor-pointer flex-col items-start rounded-2xl border-2 px-3.5 py-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                    active
                      ? 'border-duo-blue bg-duo-blue/15 shadow-[0_3px_0_#1899d6]'
                      : 'border-duo-border bg-duo-bg/60 hover:border-duo-card-light-border'
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        'font-display text-sm font-black',
                        active ? 'text-duo-blue' : 'text-white'
                      )}
                    >
                      Rubik {type}
                    </span>
                    <span className="rounded-md bg-white/8 px-1.5 py-0.5 font-display text-[11px] font-extrabold text-duo-text-muted tabular-nums">
                      {(info?.count ?? 0).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-duo-text-muted tabular-nums">
                    PB:{' '}
                    <span className={info?.pbMs ? 'text-duo-gold' : 'text-duo-text-subtle'}>
                      {formatSolveMs(info?.pbMs)}
                    </span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-1.5 self-start rounded-2xl border-2 border-duo-border bg-duo-bg p-1.5 lg:self-center">
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  className={cn(
                    'cursor-pointer rounded-xl px-3.5 py-2 font-display text-xs font-extrabold transition-all',
                    active
                      ? 'bg-duo-green/20 text-duo-green shadow-[0_2px_0_#46a302]'
                      : 'text-duo-text-muted hover:text-white'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </TactileCard>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TactileCard accentTop="blue">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Tổng lượt giải ({cubeType})
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {solveSummary.totalSolves.toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-blue/15 text-duo-blue">
              <Timer className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted tabular-nums">
            Hợp lệ: <strong className="text-duo-green">{solveSummary.validSolves}</strong> • DNF:{' '}
            <strong className="text-duo-red">{solveSummary.dnfCount}</strong>
          </p>
        </TactileCard>

        <TactileCard accentTop="gold">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Kỷ lục PB
              </p>
              <p className="mt-2 font-display text-3xl font-black text-duo-gold tabular-nums">
                {formatSolveMs(solveSummary.pbMs)}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-gold/15 text-duo-gold">
              <Trophy className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted tabular-nums">
            Trung bình (Mean):{' '}
            <strong className="text-white">{formatSolveMs(solveSummary.meanMs)}</strong>
          </p>
        </TactileCard>

        <TactileCard accentTop="orange">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Trung bình Ao5 / Ao12
              </p>
              <p className="mt-2 font-display text-2xl font-black text-white tabular-nums sm:text-3xl">
                {formatSolveMs(solveSummary.ao5Ms)}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-orange/15 text-duo-orange">
              <Zap className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted tabular-nums">
            Ao12 hiện tại:{' '}
            <strong className="text-duo-orange">{formatSolveMs(solveSummary.ao12Ms)}</strong>
          </p>
        </TactileCard>

        <TactileCard accentTop="green">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Bài học &amp; Thuật toán
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {learningSummary.completedLessonsCount}/{learningSummary.totalLessonsCount}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-green/15 text-duo-green">
              <BookOpenCheck className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted tabular-nums">
            Thuật toán đã thuộc:{' '}
            <strong className="text-duo-green">
              {learningSummary.masteredAlgorithmsCount}/{learningSummary.totalAlgorithmsCount}
            </strong>
          </p>
        </TactileCard>
      </div>

      {/* 3 Interactive Recharts Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chart 1: Solve Trend LineChart */}
        <TactileCard className="lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-black text-white">
                Xu hướng thời gian giải ({cubeType})
              </h3>
              <p className="text-xs font-semibold text-duo-text-muted">
                Biểu đồ biến thiên thời gian (giây) qua tối đa 30 lượt giải hợp lệ gần nhất
              </p>
            </div>
            <span className="rounded-xl border border-duo-blue/40 bg-duo-blue/10 px-2.5 py-1 font-display text-xs font-black text-duo-blue">
              {solveTrend.length} điểm dữ liệu
            </span>
          </div>

          {solveTrend.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={solveTrend} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
                  <CartesianGrid stroke="#202f36" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="index"
                    tickFormatter={(v) => `#${v}`}
                    axisLine={{ stroke: '#202f36' }}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis
                    tickFormatter={(v) => `${v}s`}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip content={<SolveTrendTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="timeSec"
                    name="Thời gian (giây)"
                    stroke="#1CB0F6"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#1CB0F6', strokeWidth: 2, stroke: '#131F24' }}
                    activeDot={{ r: 6, fill: '#FFC800', stroke: '#131F24', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-duo-border bg-duo-bg/50 text-sm font-semibold text-duo-text-muted">
              Chưa có lượt giải hợp lệ nào cho khối {cubeType} trong khoảng thời gian đã chọn.
            </div>
          )}
        </TactileCard>

        {/* Chart 2: Solve Distribution Histogram BarChart */}
        <TactileCard>
          <div className="mb-4">
            <h3 className="font-display text-lg font-black text-white">
              Phân bố thời gian giải ({cubeType})
            </h3>
            <p className="text-xs font-semibold text-duo-text-muted">
              Tần suất các mốc thời gian giải của người dùng
            </p>
          </div>

          {solveDistribution.length > 0 ? (
            <div className="h-68 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={solveDistribution}
                  margin={{ top: 12, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid stroke="#202f36" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="bucket"
                    axisLine={{ stroke: '#202f36' }}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 11, fontWeight: 800 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)', radius: 10 }}
                    content={<DarkBarTooltip unit=" lượt" />}
                  />
                  <Bar
                    dataKey="count"
                    name="Số lượt giải"
                    fill="#FF9600"
                    radius={[8, 8, 2, 2]}
                    maxBarSize={38}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-68 items-center justify-center rounded-2xl border-2 border-dashed border-duo-border bg-duo-bg/50 text-sm font-semibold text-duo-text-muted">
              Chưa có dữ liệu phân bố thời gian.
            </div>
          )}
        </TactileCard>

        {/* Chart 3: 5-Phase CFOP Progress BarChart */}
        <TactileCard>
          <div className="mb-4">
            <h3 className="font-display text-lg font-black text-white">Tiến độ 5 pha CFOP</h3>
            <p className="text-xs font-semibold text-duo-text-muted">
              So sánh số bài học đã hoàn thành với tổng số bài học từng giai đoạn
            </p>
          </div>

          {sectionProgress.length > 0 ? (
            <div className="h-68 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sectionProgress}
                  margin={{ top: 12, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid stroke="#202f36" strokeDasharray="4 4" vertical={false} />
                  <XAxis
                    dataKey="phaseCode"
                    axisLine={{ stroke: '#202f36' }}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 11, fontWeight: 800 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8b9ea8', fontSize: 12, fontWeight: 700 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)', radius: 10 }}
                    content={<DarkBarTooltip unit=" bài" />}
                  />
                  <Legend
                    wrapperStyle={{
                      paddingTop: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#8b9ea8',
                    }}
                  />
                  <Bar
                    dataKey="completed"
                    name="Đã hoàn thành"
                    fill="#58CC02"
                    radius={[8, 8, 2, 2]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="total"
                    name="Tổng số bài"
                    fill="#37464F"
                    radius={[8, 8, 2, 2]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-68 items-center justify-center rounded-2xl border-2 border-dashed border-duo-border bg-duo-bg/50 text-sm font-semibold text-duo-text-muted">
              Chưa có dữ liệu tiến độ giáo trình CFOP.
            </div>
          )}
        </TactileCard>
      </div>

      {/* Recent Solves Table */}
      <TactileCard className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-duo-border px-5 py-4">
          <div>
            <h3 className="font-display text-base font-black text-white">
              Lịch sử lượt giải gần nhất ({cubeType})
            </h3>
            <p className="text-xs font-semibold text-duo-text-muted">
              Hiển thị tối đa 30 lượt bấm giờ gần nhất — quản trị viên có thể xóa lượt giải bất
              thường
            </p>
          </div>
          <span className="rounded-xl border border-duo-border bg-duo-bg px-3 py-1 font-display text-xs font-extrabold text-duo-text-muted tabular-nums">
            {recentSolves.length} lượt
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-duo-border bg-duo-bg/50 font-display text-[11px] font-black tracking-wider text-duo-text-muted uppercase">
                <th className="px-5 py-3">Khối</th>
                <th className="px-4 py-3">Thời gian</th>
                <th className="px-4 py-3">Scramble</th>
                <th className="px-4 py-3">Thời điểm</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-duo-border">
              {recentSolves.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm font-semibold text-duo-text-muted"
                  >
                    Người dùng chưa có lượt giải nào trong bộ lọc này.
                  </td>
                </tr>
              ) : (
                recentSolves.map((solve) => {
                  const isDnf = solve.penalty === 'DNF' || solve.penalty === 'dnf';
                  const isPlus2 = solve.penalty === '+2' || solve.penalty === 'plus2';
                  const displayTime = isDnf
                    ? 'DNF'
                    : formatSolveMs(solve.effectiveTimeMs ?? solve.rawTimeMs);

                  return (
                    <tr key={solve.id} className="transition-colors hover:bg-white/3">
                      <td className="px-5 py-3">
                        <span className="rounded-lg border border-duo-blue/40 bg-duo-blue/15 px-2 py-0.5 font-display text-xs font-black text-duo-blue">
                          {solve.cubeType}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'font-display text-base font-black tabular-nums',
                              isDnf ? 'text-duo-red' : solve.isPb ? 'text-duo-gold' : 'text-white'
                            )}
                          >
                            {displayTime}
                          </span>
                          {isPlus2 && (
                            <span className="rounded-md border border-duo-orange/50 bg-duo-orange/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-orange">
                              +2
                            </span>
                          )}
                          {isDnf && (
                            <span className="rounded-md border border-duo-red/50 bg-duo-red/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-red">
                              DNF
                            </span>
                          )}
                          {solve.isPb && (
                            <span className="rounded-md border border-duo-gold/50 bg-duo-gold/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-gold">
                              PB
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="max-w-md px-4 py-3">
                        <p className="truncate font-mono text-xs font-semibold text-duo-text-muted">
                          {solve.scramble}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-xs font-semibold text-duo-text-muted tabular-nums">
                        {formatDateTimeVi(solve.solvedAt)}
                      </td>

                      <td className="px-5 py-3 text-right">
                        <TactileButton
                          variant="neutral"
                          size="sm"
                          disabled={deleteSolveMutation.isPending}
                          onClick={() => setSolveToDelete(solve)}
                          aria-label={`Xóa lượt giải ${displayTime}`}
                        >
                          <Trash2 className="size-3.5 text-duo-red" />
                          Xóa
                        </TactileButton>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </TactileCard>

      {/* Recent Lessons & XP Transactions Tabs */}
      <TactileCard className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-duo-border px-5 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveLogTab('lessons')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3.5 py-2 font-display text-xs font-extrabold transition-all',
                activeLogTab === 'lessons'
                  ? 'border-duo-green/60 bg-duo-green/15 text-duo-green'
                  : 'border-transparent bg-duo-bg/60 text-duo-text-muted hover:text-white'
              )}
            >
              <CheckCircle2 className="size-4" />
              Tiến độ bài học gần đây ({recentLessons.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveLogTab('xp')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 px-3.5 py-2 font-display text-xs font-extrabold transition-all',
                activeLogTab === 'xp'
                  ? 'border-duo-gold/60 bg-duo-gold/15 text-duo-gold'
                  : 'border-transparent bg-duo-bg/60 text-duo-text-muted hover:text-white'
              )}
            >
              <Sparkles className="size-4" />
              Nhật ký XP ({recentXpTransactions.length})
            </button>
          </div>
        </div>

        {activeLogTab === 'lessons' ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-duo-border bg-duo-bg/50 font-display text-[11px] font-black tracking-wider text-duo-text-muted uppercase">
                  <th className="px-5 py-3">Bài học</th>
                  <th className="px-4 py-3">Vị trí</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Điểm cao nhất</th>
                  <th className="px-4 py-3">Số lần thử</th>
                  <th className="px-5 py-3 text-right">Hoàn thành lúc</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-duo-border">
                {recentLessons.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm font-semibold text-duo-text-muted"
                    >
                      Người dùng chưa có lịch sử làm bài học nào.
                    </td>
                  </tr>
                ) : (
                  recentLessons.map((lesson) => (
                    <tr key={lesson.lessonId} className="transition-colors hover:bg-white/3">
                      <td className="px-5 py-3 font-display font-extrabold text-white">
                        {lesson.title}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-duo-text-muted">
                        Phần {lesson.sectionNum} • Chương {lesson.unitNum}
                      </td>
                      <td className="px-4 py-3">
                        {lesson.completed ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-duo-green/40 bg-duo-green/15 px-2 py-0.5 font-display text-[11px] font-black text-duo-green">
                            <CheckCircle2 className="size-3" />
                            Hoàn thành
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-duo-border bg-duo-bg px-2 py-0.5 font-display text-[11px] font-black text-duo-text-muted">
                            Đang học
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-display font-black text-duo-gold tabular-nums">
                        {lesson.bestScore}%
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-white tabular-nums">
                        {lesson.attempts} lần
                      </td>
                      <td className="px-5 py-3 text-right text-xs font-semibold text-duo-text-muted tabular-nums">
                        {formatDateTimeVi(lesson.completedAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-duo-border bg-duo-bg/50 font-display text-[11px] font-black tracking-wider text-duo-text-muted uppercase">
                  <th className="px-5 py-3">Biến động XP</th>
                  <th className="px-4 py-3">Nguồn</th>
                  <th className="px-4 py-3">Mã tham chiếu</th>
                  <th className="px-5 py-3 text-right">Thời điểm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-duo-border">
                {recentXpTransactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-sm font-semibold text-duo-text-muted"
                    >
                      Chưa có giao dịch XP nào được ghi nhận.
                    </td>
                  </tr>
                ) : (
                  recentXpTransactions.map((tx) => {
                    const isPositive = tx.amount >= 0;
                    return (
                      <tr key={tx.id} className="transition-colors hover:bg-white/3">
                        <td className="px-5 py-3">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 font-display text-sm font-black tabular-nums',
                              isPositive ? 'text-duo-green' : 'text-duo-red'
                            )}
                          >
                            <Award className="size-3.5" />
                            {isPositive ? '+' : ''}
                            {tx.amount.toLocaleString('vi-VN')} XP
                          </span>
                        </td>
                        <td className="px-4 py-3 font-display text-xs font-extrabold text-white">
                          {XP_SOURCE_LABELS[tx.source] ?? tx.source}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-duo-text-muted">
                          {tx.referenceId ?? '—'}
                        </td>
                        <td className="px-5 py-3 text-right text-xs font-semibold text-duo-text-muted tabular-nums">
                          {formatDateTimeVi(tx.createdAt)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </TactileCard>

      {/* Delete Solve Confirmation AlertDialog */}
      <AlertDialog
        open={Boolean(solveToDelete)}
        onOpenChange={(open) => {
          if (!open) setSolveToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa lượt giải?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn sắp xóa vĩnh viễn lượt giải{' '}
              <span className="font-bold text-white">
                {solveToDelete
                  ? solveToDelete.penalty === 'DNF' || solveToDelete.penalty === 'dnf'
                    ? 'DNF'
                    : formatSolveMs(solveToDelete.effectiveTimeMs ?? solveToDelete.rawTimeMs)
                  : ''}
              </span>{' '}
              ({solveToDelete?.cubeType}) của{' '}
              <span className="font-bold text-white">@{profile.username}</span>. Các chỉ số PB, Ao5,
              Ao12 và biểu đồ sẽ được tính lại ngay lập tức.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleConfirmDeleteSolve()}>
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
