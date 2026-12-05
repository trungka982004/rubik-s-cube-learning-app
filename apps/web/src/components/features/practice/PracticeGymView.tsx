'use client';

import type { RubiksCube3DHandle } from '@/components/cube/RubiksCube3DInner';
import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { ClientCube3D } from '@/components/features/lesson/ClientCube3D';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import {
  type AlgorithmItem,
  useAlgorithmsList,
  useRecordAlgorithmDrill,
  useToggleAlgorithmMastery,
} from '@/hooks/useAlgorithms';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/useUIStore';
import { type AlgorithmCategory, formatSolveTime } from '@cubilingo/shared';
import {
  Box,
  CheckCircle2,
  Copy,
  Dumbbell,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

const CATEGORY_TABS: readonly { value: 'ALL' | AlgorithmCategory; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'F2L', label: 'F2L' },
  { value: 'OLL', label: 'OLL' },
  { value: 'PLL', label: 'PLL' },
];

const MASTERY_FILTERS: readonly { value: 'ALL' | 'MASTERED' | 'LEARNING'; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'LEARNING', label: 'Đang học' },
  { value: 'MASTERED', label: 'Đã thuộc' },
];

const DEFAULT_DIFFICULTY_BADGE = {
  label: 'Trung cấp',
  color: 'text-duo-gold bg-duo-gold/15 border-duo-gold/30',
};

const DIFFICULTY_VI: Record<string, { label: string; color: string }> = {
  Beginner: { label: 'Cơ bản', color: 'text-duo-green bg-duo-green/15 border-duo-green/30' },
  Intermediate: DEFAULT_DIFFICULTY_BADGE,
  Advanced: { label: 'Nâng cao', color: 'text-duo-red bg-duo-red/15 border-duo-red/30' },
};

export function PracticeGymView() {
  const { isAuthenticated } = useAuth();
  const activeSkin = useUIStore((s) => s.activeCubeSkin);
  const { data, isLoading, isError, refetch } = useAlgorithmsList({ limit: 50 });
  const toggleMasteryMutation = useToggleAlgorithmMastery();
  const recordDrillMutation = useRecordAlgorithmDrill();

  const [category, setCategory] = useState<'ALL' | AlgorithmCategory>('ALL');
  const [masteryFilter, setMasteryFilter] = useState<'ALL' | 'MASTERED' | 'LEARNING'>('ALL');
  const [search, setSearch] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // 3D Playback Modal state
  const [demoAlgo, setDemoAlgo] = useState<AlgorithmItem | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [isPlaying3D, setIsPlaying3D] = useState(false);
  const demoCubeRef = useRef<RubiksCube3DHandle | null>(null);

  // Drill Timer Modal state
  const [drillAlgo, setDrillAlgo] = useState<AlgorithmItem | null>(null);
  const [drillRunning, setDrillRunning] = useState(false);
  const [drillMs, setDrillMs] = useState(0);
  const [lastDrillResult, setLastDrillResult] = useState<{
    timeMs: number;
    isPb: boolean;
    xpAwarded: number;
  } | null>(null);
  const drillStartRef = useRef<number>(0);
  const drillRafRef = useRef<number | null>(null);

  const filteredAlgorithms = useMemo(() => {
    const items = data?.items ?? [];
    const q = search.trim().toLowerCase();
    return items.filter((algo) => {
      if (category !== 'ALL' && algo.category !== category) return false;
      if (masteryFilter === 'MASTERED' && !algo.mastered) return false;
      if (masteryFilter === 'LEARNING' && algo.mastered) return false;
      if (q) {
        const hay =
          `${algo.name} ${algo.notation} ${algo.recognition} ${algo.triggers ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data?.items, category, masteryFilter, search]);

  const handleCopy = async (notation: string, name: string) => {
    try {
      await navigator.clipboard.writeText(notation);
      audioService.playSound('click');
      toast.success(`Đã sao chép công thức ${name}!`);
    } catch {
      toast.error('Không thể sao chép công thức.');
    }
  };

  const handleToggleMastery = async (algo: AlgorithmItem) => {
    if (!isAuthenticated) {
      toast.info('Đăng nhập để lưu trạng thái thuộc công thức và nhận +15 XP!');
      return;
    }
    try {
      const res = await toggleMasteryMutation.mutateAsync({
        id: algo.id,
        mastered: !algo.mastered,
      });
      if (res.mastered) {
        audioService.playSound('success');
        toast.success(
          res.xpAwarded > 0
            ? `Đã thuộc ${algo.name}! +${res.xpAwarded} XP!`
            : `Đã đánh dấu thuộc ${algo.name}!`
        );
      } else {
        audioService.playSound('click');
        toast.info(`Đã chuyển ${algo.name} về Đang học.`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể cập nhật trạng thái.');
    }
  };

  const handlePlayDemo3D = () => {
    if (!demoAlgo || !demoCubeRef.current || isPlaying3D) return;
    setIsPlaying3D(true);
    setActiveStepIdx(0);
    const steps = demoCubeRef.current.playAlgorithm(demoAlgo.notation, (_move, idx, total) => {
      setActiveStepIdx(idx);
      if (idx === total - 1) {
        setTimeout(() => {
          setIsPlaying3D(false);
          setActiveStepIdx(null);
        }, 350);
      }
    });
    if (steps.length === 0) {
      setIsPlaying3D(false);
      setActiveStepIdx(null);
    }
  };

  const stopDrillRaf = useCallback(() => {
    if (drillRafRef.current !== null) {
      cancelAnimationFrame(drillRafRef.current);
      drillRafRef.current = null;
    }
  }, []);

  const toggleDrillTimer = useCallback(async () => {
    if (!drillAlgo) return;

    if (!drillRunning) {
      stopDrillRaf();
      drillStartRef.current = performance.now();
      setLastDrillResult(null);
      setDrillMs(0);
      setDrillRunning(true);
      audioService.playSound('timerReady');

      const tick = () => {
        setDrillMs(performance.now() - drillStartRef.current);
        drillRafRef.current = requestAnimationFrame(tick);
      };
      drillRafRef.current = requestAnimationFrame(tick);
      return;
    }

    stopDrillRaf();
    const elapsedMs = Math.max(50, Math.round(performance.now() - drillStartRef.current));
    setDrillMs(elapsedMs);
    setDrillRunning(false);

    if (!isAuthenticated) {
      audioService.playSound('success');
      setLastDrillResult({ timeMs: elapsedMs, isPb: false, xpAwarded: 0 });
      toast.info('Đăng nhập để lưu kỷ lục Drill PB & nhận XP!');
      return;
    }

    try {
      const res = await recordDrillMutation.mutateAsync({
        id: drillAlgo.id,
        dto: { timeMs: elapsedMs, accurate: true },
      });
      setLastDrillResult({
        timeMs: elapsedMs,
        isPb: res.drill.isPb,
        xpAwarded: res.xpAwarded,
      });
      if (res.drill.isPb) {
        audioService.playSound('pbFanfare');
        toast.success(
          `PB MỚI cho ${drillAlgo.name}: ${formatSolveTime(elapsedMs)} (+${res.xpAwarded} XP)!`
        );
      } else {
        audioService.playSound('success');
        toast.success(`Hoàn thành Drill ${drillAlgo.name} (+${res.xpAwarded} XP)`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể lưu kết quả Drill.');
    }
  }, [drillAlgo, drillRunning, stopDrillRaf, isAuthenticated, recordDrillMutation]);

  useEffect(() => {
    if (!drillAlgo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        void toggleDrillTimer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drillAlgo, toggleDrillTimer]);

  useEffect(() => {
    return () => stopDrillRaf();
  }, [stopDrillRaf]);

  const masteredCount = data?.masteredCount ?? 0;
  const totalAlgorithms = data?.totalAlgorithms ?? 18;
  const masteryPct = data?.masteryPercentage ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-10">
      {/* Header Banner + Mastery Progress */}
      <TactileCard accentTop="purple">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-purple/40 bg-duo-purple/15 text-duo-purple-light">
              <Dumbbell className="size-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Algorithm Gym • Thư viện Công thức CFOP
              </h1>
              <p className="mt-1 text-sm font-semibold text-duo-text-muted">
                Luyện 18 công thức F2L, OLL, PLL cốt lõi với Flashcard, Fingertricks, 3D Playback và
                Drill Timer!
              </p>
            </div>
          </div>

          <div className="min-w-[220px] rounded-2xl border-2 border-duo-border bg-duo-bg/80 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold">
              <span className="text-duo-purple-light">Độ thuần thục</span>
              <span className="font-mono text-duo-gold tabular-nums">
                {masteredCount}/{totalAlgorithms} ({masteryPct}%)
              </span>
            </div>
            <ProgressCandyBar
              value={masteredCount}
              max={totalAlgorithms}
              color="purple"
              size="md"
              label="Tiến độ thuộc công thức"
            />
          </div>
        </div>
      </TactileCard>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-3xl border-2 border-duo-border bg-duo-card p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  audioService.playSound('click');
                  setCategory(tab.value);
                }}
                className={cn(
                  'cursor-pointer rounded-xl border-2 px-3.5 py-2 font-display text-xs font-extrabold tracking-wider uppercase transition-all',
                  active
                    ? 'border-duo-purple-dark bg-duo-purple text-white tactile-shadow-purple'
                    : 'border-duo-border bg-duo-bg text-duo-text-muted hover:text-white'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search + Mastery Filter + Flashcard Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-duo-text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, ký hiệu..."
              className="pl-9"
              aria-label="Tìm kiếm công thức"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border-2 border-duo-border bg-duo-bg p-1">
            {MASTERY_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setMasteryFilter(f.value)}
                className={cn(
                  'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors',
                  masteryFilter === f.value
                    ? 'bg-duo-card-light text-white'
                    : 'text-duo-text-muted hover:text-white'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <label
            htmlFor="flashcard-mode-switch"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-duo-border bg-duo-bg px-3 py-1.5"
          >
            <span className="text-xs font-extrabold text-duo-text-body">Flashcard</span>
            <Switch
              id="flashcard-mode-switch"
              checked={flashcardMode}
              onCheckedChange={(checked) => {
                setFlashcardMode(checked);
                setRevealedIds({});
              }}
              aria-label="Bật chế độ Flashcard ẩn công thức"
            />
          </label>
        </div>
      </div>

      {/* Algorithm Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {['s1', 's2', 's3', 's4', 's5', 's6'].map((skKey) => (
            <div
              key={skKey}
              className="h-52 animate-pulse rounded-3xl border-2 border-duo-border bg-duo-card"
            />
          ))}
        </div>
      ) : isError ? (
        <TactileCard className="text-center">
          <p className="font-display text-lg font-extrabold text-white">
            Không thể tải danh sách công thức
          </p>
          <TactileButton variant="blue" className="mt-4" onClick={() => void refetch()}>
            Thử lại
          </TactileButton>
        </TactileCard>
      ) : filteredAlgorithms.length === 0 ? (
        <TactileCard className="py-10 text-center">
          <p className="font-display text-base font-extrabold text-white">
            Không tìm thấy công thức phù hợp
          </p>
          <p className="mt-1 text-xs font-semibold text-duo-text-muted">
            Hãy thử xóa bộ lọc hoặc tìm kiếm từ khóa khác.
          </p>
        </TactileCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredAlgorithms.map((algo) => {
            const isHidden = flashcardMode && !revealedIds[algo.id];
            const diffBadge = DIFFICULTY_VI[algo.difficulty] ?? DEFAULT_DIFFICULTY_BADGE;

            return (
              <TactileCard
                key={algo.id}
                accentTop={algo.mastered ? 'green' : 'none'}
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-lg bg-duo-purple/20 px-2 py-0.5 font-display text-[11px] font-extrabold text-duo-purple-light">
                          {algo.category}
                        </span>
                        {algo.subcategory && (
                          <span className="rounded-lg bg-duo-card-light px-2 py-0.5 text-[11px] font-bold text-duo-text-muted">
                            {algo.subcategory}
                          </span>
                        )}
                        <span
                          className={cn(
                            'rounded-lg border px-2 py-0.5 text-[10px] font-extrabold',
                            diffBadge.color
                          )}
                        >
                          {diffBadge.label}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg font-extrabold text-white">
                        {algo.name}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleToggleMastery(algo)}
                      className={cn(
                        'inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border-2 px-2.5 py-1.5 text-xs font-extrabold transition-colors',
                        algo.mastered
                          ? 'border-duo-green bg-duo-green/15 text-duo-green'
                          : 'border-duo-border bg-duo-bg text-duo-text-muted hover:border-duo-green/50 hover:text-white'
                      )}
                    >
                      <CheckCircle2 className="size-3.5" />
                      {algo.mastered ? 'Đã thuộc' : 'Đánh dấu'}
                    </button>
                  </div>

                  {/* Recognition hint */}
                  <p className="text-xs font-semibold leading-relaxed text-duo-text-muted">
                    <span className="font-extrabold text-duo-text-body">Nhận diện: </span>
                    {algo.recognition}
                  </p>

                  {/* Notation / Flashcard Box */}
                  <div className="rounded-2xl border-2 border-duo-border bg-duo-bg/85 p-3.5">
                    {isHidden ? (
                      <div className="flex flex-col items-center justify-center gap-2 py-2 text-center">
                        <p className="text-xs font-bold text-duo-text-muted">
                          Thử nhớ lại công thức trong đầu trước khi lật thẻ!
                        </p>
                        <TactileButton
                          size="sm"
                          variant="blue"
                          onClick={() => setRevealedIds((prev) => ({ ...prev, [algo.id]: true }))}
                        >
                          <Eye className="size-3.5" />
                          Hiện công thức ({algo.movesCount} bước)
                        </TactileButton>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {algo.notation.split(/\s+/).map((tok, i) => (
                              <KeycapBadge key={`${algo.id}-m-${i}`} color="gold" size="sm">
                                {tok}
                              </KeycapBadge>
                            ))}
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            {flashcardMode && (
                              <button
                                type="button"
                                aria-label="Ẩn công thức"
                                onClick={() =>
                                  setRevealedIds((prev) => ({ ...prev, [algo.id]: false }))
                                }
                                className="cursor-pointer rounded-lg p-1.5 text-duo-text-muted hover:bg-white/5 hover:text-white"
                              >
                                <EyeOff className="size-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label="Sao chép công thức"
                              onClick={() => void handleCopy(algo.notation, algo.name)}
                              className="cursor-pointer rounded-lg p-1.5 text-duo-text-muted hover:bg-white/5 hover:text-white"
                            >
                              <Copy className="size-4" />
                            </button>
                          </div>
                        </div>

                        {/* Finger-trick grouping */}
                        {algo.triggers && (
                          <div className="flex items-center gap-1.5 border-t border-duo-border pt-2 text-[11px]">
                            <Sparkles className="size-3.5 shrink-0 text-duo-blue" />
                            <span className="font-bold text-duo-text-muted">Fingertricks:</span>
                            <code className="font-mono font-extrabold text-duo-blue">
                              {algo.triggers}
                            </code>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-duo-border pt-3">
                  <div className="flex items-center gap-3 text-xs font-extrabold text-duo-text-muted">
                    <span>{algo.movesCount} bước</span>
                    {algo.bestTimeMs !== null && (
                      <span className="inline-flex items-center gap-1 text-duo-gold tabular-nums">
                        <Trophy className="size-3.5" />
                        PB {formatSolveTime(algo.bestTimeMs)}
                      </span>
                    )}
                    {algo.drillCount > 0 && <span>{algo.drillCount} drills</span>}
                  </div>

                  <div className="flex items-center gap-2">
                    <TactileButton
                      size="sm"
                      variant="blue"
                      onClick={() => {
                        setDemoAlgo(algo);
                        setActiveStepIdx(null);
                        setIsPlaying3D(false);
                      }}
                    >
                      <Box className="size-3.5" />
                      Xem 3D
                    </TactileButton>
                    <TactileButton
                      size="sm"
                      variant="orange"
                      onClick={() => {
                        setDrillAlgo(algo);
                        setDrillRunning(false);
                        setDrillMs(0);
                        setLastDrillResult(null);
                      }}
                    >
                      <Timer className="size-3.5" />
                      Drill
                    </TactileButton>
                  </div>
                </div>
              </TactileCard>
            );
          })}
        </div>
      )}

      {/* ── 3D Algorithm Playback Modal ── */}
      <Dialog
        open={Boolean(demoAlgo)}
        onOpenChange={(open) => {
          if (!open) {
            setDemoAlgo(null);
            setIsPlaying3D(false);
            setActiveStepIdx(null);
          }
        }}
      >
        <DialogContent className="max-w-lg">
          {demoAlgo && (
            <>
              <DialogHeader>
                <DialogTitle>Mô phỏng 3D • {demoAlgo.name}</DialogTitle>
                <DialogDescription>{demoAlgo.recognition}</DialogDescription>
              </DialogHeader>

              <div className="flex flex-col items-center gap-4">
                <ClientCube3D
                  ref={demoCubeRef}
                  size={250}
                  bareMode
                  interactive
                  situation={demoAlgo.cubeSituationKey ?? 'solved'}
                  skin={activeSkin}
                />

                <div className="flex w-full flex-wrap justify-center gap-1.5 rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
                  {demoAlgo.notation
                    .split(/\s+/)
                    .map((tok, stepPos) => ({
                      id: `${demoAlgo.id}-${stepPos}-${tok}`,
                      tok,
                      stepPos,
                    }))
                    .map((step) => (
                      <KeycapBadge
                        key={step.id}
                        color={activeStepIdx === step.stepPos ? 'green' : 'gold'}
                        size="sm"
                        className={cn(
                          activeStepIdx === step.stepPos && 'scale-110 transition-transform'
                        )}
                      >
                        {step.tok}
                      </KeycapBadge>
                    ))}
                </div>

                <div className="flex w-full items-center justify-center gap-2.5">
                  <TactileButton
                    variant="green"
                    size="md"
                    disabled={isPlaying3D}
                    onClick={handlePlayDemo3D}
                  >
                    <Play className="size-4" />
                    {isPlaying3D ? 'Đang chạy...' : 'Chạy công thức'}
                  </TactileButton>
                  <TactileButton
                    variant="neutral"
                    size="md"
                    onClick={() => {
                      setIsPlaying3D(false);
                      setActiveStepIdx(null);
                      demoCubeRef.current?.reset();
                    }}
                  >
                    <RotateCcw className="size-4" />
                    Đặt lại
                  </TactileButton>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Per-Algorithm Drill Timer Modal ── */}
      <Dialog
        open={Boolean(drillAlgo)}
        onOpenChange={(open) => {
          if (!open) {
            stopDrillRaf();
            setDrillRunning(false);
            setDrillAlgo(null);
          }
        }}
      >
        <DialogContent className="max-w-md text-center">
          {drillAlgo && (
            <div className="flex flex-col items-center gap-4">
              <DialogHeader className="text-center">
                <DialogTitle className="text-center">Drill Tốc Độ • {drillAlgo.name}</DialogTitle>
                <DialogDescription className="text-center">
                  Nhấn phím Space hoặc nút bên dưới để bắt đầu / dừng bấm giờ thực hiện công thức.
                </DialogDescription>
              </DialogHeader>

              <div className="w-full rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
                <p className="font-mono text-sm font-extrabold text-duo-gold">
                  {drillAlgo.notation}
                </p>
                {drillAlgo.bestTimeMs !== null && (
                  <p className="mt-1 text-xs font-extrabold text-duo-text-muted">
                    PB hiện tại:{' '}
                    <span className="font-mono text-duo-green">
                      {formatSolveTime(drillAlgo.bestTimeMs)}
                    </span>
                  </p>
                )}
              </div>

              <div
                className={cn(
                  'font-mono text-6xl font-extrabold tabular-nums',
                  drillRunning ? 'text-duo-green' : 'text-white'
                )}
              >
                {formatSolveTime(drillMs)}
              </div>

              {lastDrillResult && (
                <div className="flex items-center gap-2 rounded-xl border border-duo-gold/30 bg-duo-gold/10 px-3 py-1.5 text-xs font-extrabold text-duo-gold">
                  {lastDrillResult.isPb && <span>🏆 KỶ LỤC MỚI!</span>}
                  {lastDrillResult.xpAwarded > 0 && <span>+{lastDrillResult.xpAwarded} XP</span>}
                </div>
              )}

              <TactileButton
                variant={drillRunning ? 'red' : 'green'}
                size="lg"
                fullWidth
                onClick={() => void toggleDrillTimer()}
              >
                <Timer className="size-4" />
                {drillRunning ? 'DỪNG (SPACE)' : 'BẮT ĐẦU DRILL (SPACE)'}
              </TactileButton>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
