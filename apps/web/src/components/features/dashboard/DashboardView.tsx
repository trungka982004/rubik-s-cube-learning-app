'use client';

import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAlgorithmsList } from '@/hooks/useAlgorithms';
import { useAuth } from '@/hooks/useAuth';
import {
  findNextUnlockedLesson,
  useCurriculumSections,
  useDailyQuests,
} from '@/hooks/useCurriculum';
import { useSolvesList } from '@/hooks/useSolves';
import { useOfflineSolvesStore } from '@/stores/useOfflineSolvesStore';
import { useUIStore } from '@/stores/useUIStore';
import { calculateSessionStats, formatSolveTime, getProgressToNextLevel } from '@cubilingo/shared';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Dumbbell,
  Flame,
  Gem,
  Heart,
  LogIn,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

export function DashboardView() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: curriculum, isLoading: curriculumLoading } = useCurriculumSections();
  const { data: algorithmsData } = useAlgorithmsList({ limit: 50 });
  const { data: dailyQuests } = useDailyQuests(isAuthenticated);
  const selectedCubeType = useUIStore((s) => s.selectedCubeType);
  const offlineSolves = useOfflineSolvesStore((s) => s.solves);
  const { data: serverSolves } = useSolvesList({
    cubeType: selectedCubeType,
    limit: 50,
    enabled: isAuthenticated,
  });

  const nextLessonInfo = useMemo(() => findNextUnlockedLesson(curriculum), [curriculum]);

  const levelInfo = useMemo(() => getProgressToNextLevel(user?.totalXP ?? 0), [user?.totalXP]);

  const timerSummary = useMemo(() => {
    if (serverSolves?.sessionStats && serverSolves.sessionStats.count > 0) {
      return serverSolves.sessionStats;
    }
    const localFiltered = offlineSolves
      .filter((s) => s.cubeType === selectedCubeType)
      .map((s) => ({ timeMs: s.timeMs, penalty: s.penalty }));
    return calculateSessionStats(localFiltered);
  }, [serverSolves, offlineSolves, selectedCubeType]);

  const recommendedAlgos = useMemo(() => {
    const items = algorithmsData?.items ?? [];
    const unmastered = items.filter((a) => !a.mastered);
    return (unmastered.length > 0 ? unmastered : items).slice(0, 3);
  }, [algorithmsData]);

  const completedLessons = curriculum?.completedCount ?? 0;
  const totalLessons = curriculum?.totalLessons ?? 125;
  const curriculumPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8 lg:flex-row lg:items-start">
      {/* ── Main Left/Center Column ── */}
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        {/* Hero Mascot Banner */}
        <TactileCard accentTop="green" className="relative overflow-hidden">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="relative flex size-24 shrink-0 items-center justify-center rounded-3xl border-2 border-duo-green/35 bg-duo-green/10 sm:size-28">
              <MascotAvatar variant="owl" size={96} priority />
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-duo-green/30 bg-duo-green/15 px-3 py-0.5 text-[11px] font-extrabold tracking-wider text-duo-green uppercase">
                <Sparkles className="size-3" />
                {isAuthenticated ? `Cấp độ ${levelInfo.level} • Speedcuber` : 'Chế độ Khách'}
              </div>

              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {isAuthenticated
                  ? `Chào mừng trở lại, ${user?.username}!`
                  : 'Chinh phục Rubik 3×3 theo chuẩn CFOP!'}
              </h1>

              <p className="mt-1.5 text-sm font-semibold text-duo-text-muted">
                {isAuthenticated
                  ? 'Duy trì chuỗi ngày học đều đặn và phá kỷ lục cá nhân mới hôm nay nhé.'
                  : 'Học 125 bài tương tác 3D, bấm giờ chuẩn WCA và luyện 18 công thức F2L/OLL/PLL miễn phí.'}
              </p>

              {/* XP / Level Bar */}
              {isAuthenticated ? (
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="flex items-center gap-1.5 text-duo-gold">
                      <Zap className="size-3.5 fill-current" />
                      {(user?.totalXP ?? 0).toLocaleString('vi-VN')} XP
                    </span>
                    <span className="text-duo-text-muted">
                      Còn {levelInfo.xpToNextLevel} XP lên Cấp {levelInfo.level + 1}
                    </span>
                  </div>
                  <ProgressCandyBar
                    value={levelInfo.currentLevelXP}
                    max={levelInfo.xpPerLevel}
                    color="gold"
                    size="md"
                    label="Tiến độ kinh nghiệm lên cấp"
                  />
                </div>
              ) : (
                !authLoading && (
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                    <TactileButton asChild variant="green" size="md">
                      <Link href="/learn">
                        Bắt đầu học ngay
                        <ArrowRight className="size-4" />
                      </Link>
                    </TactileButton>
                    <TactileButton asChild variant="neutral" size="md">
                      <Link href="/login">
                        <LogIn className="size-4" />
                        Đăng nhập lưu tiến độ
                      </Link>
                    </TactileButton>
                  </div>
                )
              )}
            </div>
          </div>
        </TactileCard>

        {/* Continue Learning Card */}
        <TactileCard accentTop="blue">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-duo-blue/15 px-2.5 py-1 font-display text-xs font-extrabold tracking-wider text-duo-blue uppercase">
                  <BookOpen className="size-3.5" />
                  Tiếp tục lộ trình CFOP
                </span>
                <span className="text-xs font-extrabold text-duo-text-muted">
                  {completedLessons}/{totalLessons} bài ({curriculumPct}%)
                </span>
              </div>

              {curriculumLoading ? (
                <div className="space-y-2 pt-1">
                  <div className="h-6 w-56 animate-pulse rounded-lg bg-duo-card-light" />
                  <div className="h-4 w-72 animate-pulse rounded-lg bg-duo-card-light" />
                </div>
              ) : nextLessonInfo ? (
                <>
                  <h2 className="font-display text-xl font-extrabold text-white">
                    {nextLessonInfo.lesson.title}
                  </h2>
                  <p className="text-sm font-semibold text-duo-text-muted">
                    Phần {nextLessonInfo.section.sectionNum} • Unit {nextLessonInfo.unit.unitNum}:{' '}
                    {nextLessonInfo.unit.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {nextLessonInfo.lesson.notation && (
                      <KeycapBadge color="gold" size="sm">
                        {nextLessonInfo.lesson.notation}
                      </KeycapBadge>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-xl border border-duo-gold/30 bg-duo-gold/10 px-2.5 py-0.5 text-xs font-extrabold text-duo-gold">
                      +{nextLessonInfo.lesson.xpReward} XP
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-sm font-semibold text-duo-text-muted">
                  Khám phá bản đồ 5 giai đoạn CFOP với 125 bài học tương tác 3D.
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <TactileButton asChild variant="green" size="lg">
                <Link
                  href={
                    nextLessonInfo && nextLessonInfo.lesson.nodeType !== 'CHEST'
                      ? `/lesson/${nextLessonInfo.lesson.id}`
                      : '/learn'
                  }
                >
                  {nextLessonInfo?.lesson.nodeType === 'CHEST' ? 'Mở rương báu' : 'Tiếp tục học'}
                  <ArrowRight className="size-4" />
                </Link>
              </TactileButton>
              <Link
                href="/learn"
                className="text-center text-xs font-extrabold text-duo-blue hover:underline sm:text-right"
              >
                Xem toàn bộ bản đồ CFOP
              </Link>
            </div>
          </div>

          <div className="mt-4">
            <ProgressCandyBar
              value={completedLessons}
              max={totalLessons}
              color="blue"
              size="sm"
              label="Tiến độ hoàn thành lộ trình CFOP"
            />
          </div>
        </TactileCard>

        {/* Quick WCA Timer + Recommended Algorithms Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Quick WCA Timer Card */}
          <TactileCard accentTop="orange" className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-duo-orange uppercase">
                  <Timer className="size-4" />
                  Bấm giờ WCA ({selectedCubeType})
                </span>
                <span className="rounded-lg border border-duo-border bg-duo-bg px-2 py-0.5 text-[11px] font-extrabold text-duo-text-muted">
                  {timerSummary.count} lượt giải
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border-2 border-duo-border bg-duo-bg/80 p-3">
                  <p className="text-[11px] font-extrabold tracking-wider text-duo-text-muted uppercase">
                    Kỷ lục (PB)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-duo-gold tabular-nums">
                    {formatSolveTime(timerSummary.bestMs)}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-duo-border bg-duo-bg/80 p-3">
                  <p className="text-[11px] font-extrabold tracking-wider text-duo-text-muted uppercase">
                    Trung bình Ao5
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-duo-green tabular-nums">
                    {formatSolveTime(timerSummary.ao5Ms)}
                  </p>
                </div>
              </div>
            </div>

            <TactileButton asChild variant="orange" fullWidth>
              <Link href="/timer">
                Vào Speed Timer
                <ArrowRight className="size-4" />
              </Link>
            </TactileButton>
          </TactileCard>

          {/* Recommended Algorithms Card */}
          <TactileCard accentTop="purple" className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-duo-purple-light uppercase">
                  <Dumbbell className="size-4" />
                  Công thức gợi ý
                </span>
                <span className="text-xs font-extrabold text-duo-text-muted">
                  {algorithmsData?.masteredCount ?? 0}/{algorithmsData?.totalAlgorithms ?? 18} thuộc
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {recommendedAlgos.length === 0 ? (
                  <p className="py-4 text-center text-xs font-semibold text-duo-text-muted">
                    Đang tải thư viện công thức F2L / OLL / PLL...
                  </p>
                ) : (
                  recommendedAlgos.map((algo) => (
                    <div
                      key={algo.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-duo-border bg-duo-bg/75 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-duo-purple/20 px-1.5 py-0.5 text-[10px] font-extrabold text-duo-purple-light">
                            {algo.category}
                          </span>
                          <p className="truncate font-display text-sm font-extrabold text-white">
                            {algo.name}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate font-mono text-xs font-bold text-duo-gold">
                          {algo.notation}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-extrabold text-duo-text-muted">
                        {algo.movesCount} bước
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <TactileButton asChild variant="purple" fullWidth>
              <Link href="/practice">
                Mở Algorithm Gym
                <ArrowRight className="size-4" />
              </Link>
            </TactileButton>
          </TactileCard>
        </div>
      </div>

      {/* ── Right Rail ── */}
      <aside className="flex w-full shrink-0 flex-col gap-5 lg:w-[336px]">
        {/* Streak & Vitality Card */}
        <TactileCard>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-white">Chuỗi ngày học</h3>
            <span className="inline-flex items-center gap-1 rounded-xl bg-duo-orange/15 px-2.5 py-1 text-xs font-extrabold text-duo-orange">
              <Flame className="size-3.5 fill-current" />
              {user?.streak ?? 0} ngày
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-duo-border bg-duo-bg/75 p-2.5 text-center">
              <Heart className="mx-auto size-4 fill-duo-red text-duo-red" />
              <p className="mt-1 font-display text-sm font-extrabold text-white tabular-nums">
                {user ? `${user.hearts}/5` : '5/5'}
              </p>
              <p className="text-[10px] font-bold text-duo-text-muted">Tim</p>
            </div>
            <div className="rounded-2xl border border-duo-border bg-duo-bg/75 p-2.5 text-center">
              <Gem className="mx-auto size-4 fill-duo-blue text-duo-blue" />
              <p className="mt-1 font-display text-sm font-extrabold text-white tabular-nums">
                {user?.gems ?? 0}
              </p>
              <p className="text-[10px] font-bold text-duo-text-muted">Đá quý</p>
            </div>
            <div className="rounded-2xl border border-duo-border bg-duo-bg/75 p-2.5 text-center">
              <Shield className="mx-auto size-4 text-duo-blue" />
              <p className="mt-1 font-display text-sm font-extrabold text-white tabular-nums">
                {user?.longestStreak ?? 0}
              </p>
              <p className="text-[10px] font-bold text-duo-text-muted">Kỷ lục</p>
            </div>
          </div>
        </TactileCard>

        {/* Daily Quests Summary */}
        <TactileCard>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-white">Nhiệm vụ hôm nay</h3>
            <Trophy className="size-4 text-duo-gold" />
          </div>

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-duo-border bg-duo-bg/70 p-4 text-center">
              <p className="text-xs font-semibold text-duo-text-muted">
                Đăng nhập để nhận 3 nhiệm vụ XP & Đá quý mới mỗi ngày!
              </p>
              <TactileButton asChild variant="blue" size="sm" className="mt-3">
                <Link href="/login">Đăng nhập ngay</Link>
              </TactileButton>
            </div>
          ) : dailyQuests?.quests && dailyQuests.quests.length > 0 ? (
            <div className="space-y-3">
              {dailyQuests.quests.map((quest) => (
                <div
                  key={quest.id}
                  className="rounded-2xl border border-duo-border bg-duo-bg/75 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold text-white">{quest.title}</p>
                    {quest.completed ? (
                      <CheckCircle2 className="size-4 shrink-0 text-duo-green" />
                    ) : (
                      <span className="shrink-0 font-mono text-[11px] font-extrabold text-duo-gold">
                        +{quest.xpReward} XP
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressCandyBar
                      value={quest.progress}
                      max={quest.targetValue}
                      color={quest.completed ? 'green' : 'gold'}
                      size="sm"
                      label={quest.title}
                    />
                    <span className="shrink-0 font-mono text-[11px] font-extrabold text-duo-text-muted tabular-nums">
                      {quest.progress}/{quest.targetValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-semibold text-duo-text-muted">
              Đang tải nhiệm vụ hàng ngày...
            </p>
          )}
        </TactileCard>

        {/* Quick Links */}
        <TactileCard>
          <h3 className="mb-3 font-display text-base font-extrabold text-white">Truy cập nhanh</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/learn"
              className="flex items-center gap-2 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-3 text-xs font-extrabold text-white transition-colors hover:border-duo-green/50"
            >
              <BookOpen className="size-4 text-duo-green" />
              Lộ trình học
            </Link>
            <Link
              href="/timer"
              className="flex items-center gap-2 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-3 text-xs font-extrabold text-white transition-colors hover:border-duo-orange/50"
            >
              <Timer className="size-4 text-duo-orange" />
              Speed Timer
            </Link>
            <Link
              href="/practice"
              className="flex items-center gap-2 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-3 text-xs font-extrabold text-white transition-colors hover:border-duo-purple/50"
            >
              <Dumbbell className="size-4 text-duo-purple-light" />
              Luyện Gym
            </Link>
            <Link
              href="/explore"
              className="flex items-center gap-2 rounded-2xl border-2 border-duo-border bg-duo-bg/75 p-3 text-xs font-extrabold text-white transition-colors hover:border-duo-blue/50"
            >
              <Compass className="size-4 text-duo-blue" />
              Ký hiệu WCA
            </Link>
          </div>
        </TactileCard>
      </aside>
    </div>
  );
}
