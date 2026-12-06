'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { AdminActivityChart } from '@/components/features/admin/AdminActivityChart';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAdminAnalytics, useAdminRolloverLeaderboard } from '@/hooks/useAdmin';
import type { CFOPPhaseCode } from '@cubilingo/shared';
import {
  Activity,
  BookOpenCheck,
  Crown,
  RefreshCw,
  Sparkles,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';

const PHASE_META: Record<CFOPPhaseCode, { label: string; barColor: string; badgeClass: string }> = {
  CROSS: {
    label: 'Cross (Chữ thập trắng)',
    barColor: '#58CC02',
    badgeClass: 'border-duo-green/40 bg-duo-green/15 text-duo-green',
  },
  F2L: {
    label: 'F2L Cơ bản',
    barColor: '#1CB0F6',
    badgeClass: 'border-duo-blue/40 bg-duo-blue/15 text-duo-blue',
  },
  ADV_F2L: {
    label: 'F2L Nâng cao',
    barColor: '#CE82FF',
    badgeClass: 'border-duo-purple/40 bg-duo-purple/15 text-duo-purple',
  },
  OLL: {
    label: 'OLL (Định hướng mặt vàng)',
    barColor: '#FF9600',
    badgeClass: 'border-duo-orange/40 bg-duo-orange/15 text-duo-orange',
  },
  PLL: {
    label: 'PLL (Hoán vị tầng cuối)',
    barColor: '#FFC800',
    badgeClass: 'border-duo-gold/40 bg-duo-gold/15 text-duo-gold',
  },
};

export default function AdminOverviewPage() {
  const { data, isLoading, isError, refetch } = useAdminAnalytics();
  const rolloverMutation = useAdminRolloverLeaderboard();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['a', 'b', 'c', 'd'].map((id) => (
            <TactileCard key={id} className="h-32 animate-pulse">
              <div className="h-4 w-28 rounded-lg bg-duo-card-light" />
              <div className="mt-4 h-9 w-24 rounded-xl bg-duo-card-light" />
            </TactileCard>
          ))}
        </div>
        <TactileCard className="h-80 animate-pulse" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <TactileCard accentTop="red" className="text-center">
        <p className="font-display text-lg font-extrabold text-white">
          Không thể tải dữ liệu thống kê quản trị
        </p>
        <p className="mt-1 text-sm font-semibold text-duo-text-muted">
          Kiểm tra kết nối API hoặc thử tải lại.
        </p>
        <div className="mt-4 flex justify-center">
          <TactileButton variant="blue" size="sm" onClick={() => void refetch()}>
            <RefreshCw className="size-4" />
            Thử lại
          </TactileButton>
        </div>
      </TactileCard>
    );
  }

  const topPhases = data.topCfopPhases ?? [];
  const maxPhaseCompletions = Math.max(1, ...topPhases.map((p) => p.completedLessons));
  const dailySeries = data.dailySeries ?? [];

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TactileCard accentTop="blue">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Tổng người dùng
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {data.totalUsers.toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-blue/15 text-duo-blue">
              <Users className="size-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs font-bold text-duo-gold">
            <Crown className="size-3.5 shrink-0" />
            <span>{(data.proUsers ?? 0).toLocaleString('vi-VN')} tài khoản PRO</span>
          </div>
        </TactileCard>

        <TactileCard accentTop="green">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Hoạt động 7 ngày
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {data.activeUsers7d.toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-green/15 text-duo-green">
              <Activity className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted">
            Người dùng có phiên học trong 7 ngày gần nhất
          </p>
        </TactileCard>

        <TactileCard accentTop="orange">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Lượt giải WCA
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {data.totalSolves.toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-orange/15 text-duo-orange">
              <Timer className="size-5" />
            </div>
          </div>
          <p className="mt-3 text-xs font-semibold text-duo-text-muted">
            Tổng lượt bấm giờ lưu trên hệ thống
          </p>
        </TactileCard>

        <TactileCard accentTop="purple">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
                Bài học hoàn thành
              </p>
              <p className="mt-2 font-display text-3xl font-black text-white tabular-nums">
                {data.totalLessonsCompleted.toLocaleString('vi-VN')}
              </p>
            </div>
            <div className="flex size-11 items-center justify-center rounded-2xl bg-duo-purple/15 text-duo-purple">
              <BookOpenCheck className="size-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-duo-purple">
            <Sparkles className="size-3.5 shrink-0" />
            <span>{data.totalXp.toLocaleString('vi-VN')} tổng XP toàn hệ thống</span>
          </div>
        </TactileCard>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 7-Day Activity Chart */}
        <TactileCard className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-black text-white">Hoạt động 7 ngày qua</h2>
              <p className="text-xs font-semibold text-duo-text-muted">
                So sánh số lượt đăng ký mới và số lượt giải WCA mỗi ngày
              </p>
            </div>
            <TactileButton variant="neutral" size="sm" onClick={() => void refetch()}>
              <RefreshCw className="size-3.5" />
              Làm mới
            </TactileButton>
          </div>
          {dailySeries.length > 0 ? (
            <AdminActivityChart data={dailySeries} />
          ) : (
            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-duo-border bg-duo-bg/50 text-sm font-semibold text-duo-text-muted">
              Chưa có dữ liệu biểu đồ 7 ngày.
            </div>
          )}
        </TactileCard>

        {/* CFOP Phase Breakdown + Rollover Action */}
        <div className="flex flex-col gap-6">
          <TactileCard accentTop="gold">
            <h2 className="font-display text-lg font-black text-white">
              Tiến độ theo giai đoạn CFOP
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-duo-text-muted">
              Lượt hoàn thành bài học theo từng giai đoạn
            </p>
            <div className="mt-4 flex flex-col gap-3.5">
              {topPhases.length === 0 ? (
                <p className="text-sm font-semibold text-duo-text-muted">
                  Chưa có dữ liệu hoàn thành bài học.
                </p>
              ) : (
                topPhases.map((phase) => {
                  const meta = PHASE_META[phase.phaseCode] ?? {
                    label: phase.phaseName ?? phase.phaseCode,
                    barColor: '#1CB0F6',
                    badgeClass: 'border-duo-blue/40 bg-duo-blue/15 text-duo-blue',
                  };
                  const pct = Math.max(
                    4,
                    Math.round((phase.completedLessons / maxPhaseCompletions) * 100)
                  );
                  return (
                    <div key={`${phase.sectionNum}-${phase.phaseCode}`} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold">
                        <span
                          className={`rounded-lg border px-2 py-0.5 font-display text-[11px] font-black ${meta.badgeClass}`}
                        >
                          {phase.phaseCode}
                        </span>
                        <span className="flex-1 truncate text-duo-text-muted">
                          {phase.phaseName ?? meta.label}
                        </span>
                        <span className="font-display font-black text-white tabular-nums">
                          {phase.completedLessons.toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-duo-bg">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: meta.barColor }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </TactileCard>

          <TactileCard accentTop="orange">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-duo-orange/15 text-duo-orange">
                <Trophy className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-base font-black text-white">
                  Chốt Bảng Xếp Hạng Tuần
                </h2>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-duo-text-muted">
                  Chạy tiến trình thăng hạng / xuống hạng tuần cho tất cả giải đấu (có khóa an toàn
                  advisory lock).
                </p>
              </div>
            </div>

            <div className="mt-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <TactileButton
                    variant="orange"
                    size="md"
                    fullWidth
                    disabled={rolloverMutation.isPending}
                  >
                    <Trophy className="size-4" />
                    {rolloverMutation.isPending ? 'Đang xử lý...' : 'Chốt BXH tuần (Rollover)'}
                  </TactileButton>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Xác nhận chốt BXH tuần?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Hệ thống sẽ tính toán thăng hạng, xuống hạng và mở tuần thi đấu mới cho toàn
                      bộ người dùng. Bạn có chắc muốn thực hiện ngay bây giờ?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
                    <AlertDialogAction onClick={() => rolloverMutation.mutate()}>
                      Xác nhận chốt BXH
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </TactileCard>
        </div>
      </div>
    </div>
  );
}
