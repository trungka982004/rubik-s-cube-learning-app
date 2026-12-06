'use client';

import type { CubeFaceSnapshot } from '@/components/cube/CubeEngine';
import { CubeNet2D } from '@/components/cube/CubeNet2D';
import type { RubiksCube3DHandle } from '@/components/cube/RubiksCube3DInner';
import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { ClientCube3D } from '@/components/features/lesson/ClientCube3D';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import {
  useAttemptLesson,
  useLessonDetail,
  usePurchaseHeartRefill,
  useRefillHearts,
} from '@/hooks/useCurriculum';
import { ApiError } from '@/lib/api';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/useUIStore';
import { type CubeFace, type LessonAttemptResponse, getCubeSituation } from '@cubilingo/shared';
import {
  ArrowRight,
  CheckCircle2,
  Gem,
  Grid2x2,
  Heart,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

const FACES: readonly { code: CubeFace; label: string; color: string }[] = [
  { code: 'U', label: 'U', color: '#FACC15' },
  { code: 'D', label: 'D', color: '#F8FAFC' },
  { code: 'F', label: 'F', color: '#22C55E' },
  { code: 'B', label: 'B', color: '#3B82F6' },
  { code: 'R', label: 'R', color: '#EF4444' },
  { code: 'L', label: 'L', color: '#F97316' },
];

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;

export function LessonQuizView({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const activeSkin = useUIStore((s) => s.activeCubeSkin);
  const { data: lesson, isLoading, isError, refetch } = useLessonDetail(lessonId);
  const attemptMutation = useAttemptLesson(lessonId);
  const refillHeartsMutation = useRefillHearts();
  const buyHeartsMutation = usePurchaseHeartRefill();

  const cubeRef = useRef<RubiksCube3DHandle | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [highlightFace, setHighlightFace] = useState<CubeFace | null>(null);
  const [result, setResult] = useState<LessonAttemptResponse | null>(null);
  const [noHeartsOpen, setNoHeartsOpen] = useState(false);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [faceSnapshot, setFaceSnapshot] = useState<CubeFaceSnapshot | null>(null);
  const [show2DNet, setShow2DNet] = useState(false);

  const situation = useMemo(
    () => getCubeSituation(lesson?.cubeSituationKey || lesson?.id),
    [lesson?.cubeSituationKey, lesson?.id]
  );

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [user?.role, router]);

  useEffect(() => {
    if (!lessonId) return;
    startedAtRef.current = Date.now();
    setSelectedIndex(null);
    setResult(null);
    setHighlightFace(situation.highlightFace);
  }, [lessonId, situation.highlightFace]);

  const currentHearts = result?.heartsRemaining ?? user?.hearts ?? 5;

  const handleCheck = useCallback(async () => {
    if (selectedIndex === null || !lesson || attemptMutation.isPending) return;

    if (!isAuthenticated) {
      toast.info('Đăng nhập để nộp đáp án và lưu tiến độ + XP của bạn!');
      router.push('/login');
      return;
    }

    if (currentHearts <= 0) {
      audioService.playSound('failure');
      setNoHeartsOpen(true);
      return;
    }

    const timeSpentSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

    try {
      const res = await attemptMutation.mutateAsync({
        selectedOptionIndex: selectedIndex,
        timeSpentSeconds,
      });
      setResult(res);
      if (res.correct) {
        audioService.playSound('success');
      } else {
        audioService.playSound('failure');
        if (res.heartsRemaining <= 0) {
          setNoHeartsOpen(true);
        }
      }
    } catch (err) {
      if (
        err instanceof ApiError &&
        err.status === 400 &&
        typeof err.details === 'object' &&
        err.details !== null &&
        'code' in err.details &&
        (err.details as { code?: string }).code === 'NO_HEARTS'
      ) {
        audioService.playSound('failure');
        setNoHeartsOpen(true);
        return;
      }
      audioService.playSound('failure');
      toast.error(err instanceof Error ? err.message : 'Không thể chấm điểm lúc này.');
    }
  }, [selectedIndex, lesson, attemptMutation, isAuthenticated, router, currentHearts]);

  const handleRetry = useCallback(() => {
    audioService.playSound('click');
    setResult(null);
    setSelectedIndex(null);
  }, []);

  // Keyboard shortcuts: 1-4 / A-D, Enter, Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        router.push('/learn');
        return;
      }

      if (noHeartsOpen) return;

      if (!result) {
        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          A: 0,
          '2': 1,
          b: 1,
          B: 1,
          '3': 2,
          c: 2,
          C: 2,
          '4': 3,
          d: 3,
          D: 3,
        };
        const idx = keyMap[e.key];
        if (idx !== undefined && lesson && idx < lesson.options.length) {
          e.preventDefault();
          audioService.playSound('click');
          setSelectedIndex(idx);
          return;
        }
        if (e.key === 'Enter' && selectedIndex !== null) {
          e.preventDefault();
          void handleCheck();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (result.correct) {
          router.push('/learn');
        } else {
          handleRetry();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson, result, selectedIndex, noHeartsOpen, router, handleCheck, handleRetry]);

  const handlePlayDemo = () => {
    if (!lesson?.notation || !cubeRef.current || isPlayingDemo) return;
    setIsPlayingDemo(true);
    const steps = cubeRef.current.playAlgorithm(lesson.notation, (_move, idx, total) => {
      if (idx === total - 1) {
        setTimeout(() => setIsPlayingDemo(false), 320);
      }
    });
    if (steps.length === 0) {
      setIsPlayingDemo(false);
    }
  };

  const handleFaceHighlight = (face: CubeFace) => {
    setHighlightFace(face);
    cubeRef.current?.executeMove(face);
  };

  const handleRefillPractice = async () => {
    try {
      await refillHeartsMutation.mutateAsync();
      audioService.playSound('success');
      toast.success('Đã phục hồi đầy 5/5 tim miễn phí!');
      setNoHeartsOpen(false);
      setResult(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể phục hồi tim.');
    }
  };

  const handleBuyHearts = async () => {
    try {
      await buyHeartsMutation.mutateAsync();
      audioService.playSound('pbFanfare');
      toast.success('Đã mua Hồi Đầy Tim bằng Đá quý!');
      setNoHeartsOpen(false);
      setResult(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không đủ Đá quý để mua vật phẩm này.');
    }
  };

  if (user?.role === 'ADMIN') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-duo-bg p-6 text-center">
        <div className="flex size-14 animate-pulse items-center justify-center rounded-2xl border-2 border-duo-gold/50 bg-duo-gold/15 text-duo-gold shadow-[0_4px_0_#a37300]">
          <ShieldCheck className="size-7" />
        </div>
        <p className="font-display text-sm font-black tracking-wider text-duo-gold uppercase">
          ADMIN CONSOLE
        </p>
        <p className="text-sm font-semibold text-duo-text-muted">
          Tài khoản quản trị không tham gia bài học. Đang chuyển về Bảng Điều Khiển...
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-4xl flex-col items-center justify-center gap-4 p-6">
        <MascotAvatar variant="owl" size={96} />
        <p className="font-display text-lg font-extrabold text-white">Đang tải bài học 3D...</p>
      </div>
    );
  }

  if (isError || !lesson) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-display text-xl font-extrabold text-white">Không tìm thấy bài học</p>
        <div className="flex gap-3">
          <TactileButton variant="neutral" onClick={() => void refetch()}>
            Thử lại
          </TactileButton>
          <TactileButton asChild variant="blue">
            <Link href="/learn">Quay lại lộ trình</Link>
          </TactileButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-duo-bg text-duo-text">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-30 border-b-2 border-duo-border bg-duo-bg/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
          <Link
            href="/learn"
            aria-label="Thoát bài học (Esc)"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-border bg-duo-card text-duo-text-muted transition-colors hover:border-duo-card-light-border hover:text-white"
          >
            <X className="size-5" />
          </Link>

          <div className="flex-1">
            <ProgressCandyBar
              value={lesson.meta.lessonIndex}
              max={lesson.meta.totalInUnit}
              color="green"
              size="md"
              label={`Bài ${lesson.meta.lessonIndex} / ${lesson.meta.totalInUnit}`}
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card px-3 py-1.5 font-display text-xs font-extrabold text-duo-red tabular-nums">
              <Heart className="size-4 fill-current" />
              {currentHearts}/5
            </span>
            <span className="hidden items-center gap-1 rounded-2xl border-2 border-duo-border bg-duo-card px-3 py-1.5 font-display text-xs font-extrabold text-duo-gold tabular-nums sm:inline-flex">
              <Zap className="size-4 fill-current" />+{lesson.xpReward} XP
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 pb-36 sm:px-6">
        {/* Unit / Lesson Meta & Mascot Question Bubble */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="hidden shrink-0 sm:block">
            <MascotAvatar variant="owl" size={76} />
          </div>

          <div className="relative flex-1 rounded-3xl border-2 border-duo-card-light-border bg-duo-card p-5 tactile-card-shadow">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="rounded-xl px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white uppercase"
                style={{ backgroundColor: lesson.meta.accentColor }}
              >
                {lesson.meta.unitTitle} • Bài {lesson.lessonNum}
              </span>
              {lesson.notation && (
                <KeycapBadge color="gold" size="sm">
                  {lesson.notation}
                </KeycapBadge>
              )}
            </div>

            <h1 className="mt-2 font-display text-lg font-extrabold leading-snug text-white sm:text-xl">
              {lesson.question}
            </h1>
            <p className="mt-1 text-xs font-semibold text-duo-text-muted">{lesson.subtitle}</p>
          </div>
        </div>

        {/* 2-Column Interactive Arena: 3D Cube + 4 Tactile Options */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Holographic 3D Cube Arena */}
          <div className="flex flex-col items-center gap-3.5 rounded-3xl border-2 border-duo-blue/30 bg-[#0f1a20] p-5 shadow-[0_0_40px_rgba(28,176,246,0.08)] lg:col-span-5">
            <div className="flex w-full items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-duo-blue uppercase">
                <Sparkles className="size-3.5" />
                Mô phỏng 3D trực quan
              </span>
              <span className="truncate text-[11px] font-bold text-duo-text-muted">
                {situation.title}
              </span>
            </div>

            <ClientCube3D
              ref={cubeRef}
              size={240}
              bareMode
              interactive
              enableLayerDrag
              lessonId={lesson.id}
              situation={lesson.cubeSituationKey}
              highlightFace={highlightFace}
              skin={activeSkin}
              onStateChange={setFaceSnapshot}
            />

            <p className="rounded-full border border-duo-border bg-duo-bg/70 px-3 py-0.5 text-center text-[11px] font-bold text-duo-text-muted">
              Kéo mặt để xoay tầng • Kéo nền để xoay góc
            </p>

            {show2DNet && faceSnapshot && (
              <CubeNet2D faces={faceSnapshot} highlightFace={highlightFace} compact />
            )}

            {situation.interactiveTip && (
              <p className="text-center text-xs font-semibold text-duo-text-body">
                {situation.interactiveTip}
              </p>
            )}

            {/* U/D/F/B/R/L Face Highlight + Demo Controls */}
            <div className="flex w-full flex-wrap items-center justify-center gap-1.5">
              {FACES.map((face) => {
                const isActive = highlightFace === face.code;
                return (
                  <button
                    key={face.code}
                    type="button"
                    onClick={() => handleFaceHighlight(face.code)}
                    className={cn(
                      'inline-flex h-9 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 font-mono text-xs font-extrabold transition-all',
                      isActive
                        ? 'border-duo-gold bg-duo-gold/15 text-duo-gold shadow-[0_3px_0_#d9a700]'
                        : 'border-duo-card-light-border bg-duo-card text-duo-text hover:border-duo-blue/60'
                    )}
                  >
                    <span
                      className="size-2.5 rounded-full border border-black/30"
                      style={{ backgroundColor: face.color }}
                    />
                    {face.label}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full flex-wrap items-center justify-center gap-2">
              {lesson.notation && (
                <TactileButton
                  size="sm"
                  variant="blue"
                  onClick={handlePlayDemo}
                  disabled={isPlayingDemo}
                >
                  <Play className="size-3.5" />
                  {isPlayingDemo ? 'Đang chạy...' : `Chạy ${lesson.notation}`}
                </TactileButton>
              )}
              <TactileButton
                size="sm"
                variant="neutral"
                onClick={() => {
                  setHighlightFace(situation.highlightFace);
                  cubeRef.current?.reset();
                }}
              >
                <RotateCcw className="size-3.5" />
                Đặt lại 3D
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

          {/* 4 Tactile 3D Option Cards */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between text-xs font-extrabold text-duo-text-muted">
              <span>Chọn đáp án đúng nhất:</span>
              <span className="hidden font-mono sm:inline">Phím tắt: 1-4 / A-D • Enter</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {lesson.options.map((opt, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectOption = result && result.correctAnswerIndex === idx;
                const isWrongSelection = result && !result.correct && isSelected;

                return (
                  <button
                    key={`${lesson.id}-opt-${idx}`}
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() => {
                      audioService.playSound('click');
                      setSelectedIndex(idx);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition-all duration-100 active:translate-y-0.5 disabled:cursor-default',
                      isCorrectOption
                        ? 'border-duo-green bg-duo-green/15 text-white shadow-[0_4px_0_#46a302]'
                        : isWrongSelection
                          ? 'border-duo-red bg-duo-red/15 text-white shadow-[0_4px_0_#ea2b2b]'
                          : isSelected
                            ? 'border-duo-blue bg-duo-blue/15 text-white shadow-[0_4px_0_#1899d6]'
                            : 'border-duo-card-light-border bg-duo-card text-duo-text-body shadow-[0_4px_0_#141b20] hover:border-duo-blue/50'
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-xl border-2 font-mono text-sm font-extrabold',
                        isCorrectOption
                          ? 'border-duo-green bg-duo-green text-white'
                          : isWrongSelection
                            ? 'border-duo-red bg-duo-red text-white'
                            : isSelected
                              ? 'border-duo-blue bg-duo-blue text-white'
                              : 'border-duo-border bg-duo-bg text-duo-text-muted'
                      )}
                    >
                      {OPTION_KEYS[idx] ?? idx + 1}
                    </span>
                    <span className="flex-1 text-sm font-bold leading-snug sm:text-base">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* ── Bottom Check Bar (when no result yet) ── */}
      {!result && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-duo-border bg-duo-card/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <TactileButton asChild variant="neutral" size="md">
              <Link href="/learn">Bỏ qua</Link>
            </TactileButton>

            <TactileButton
              variant="green"
              size="lg"
              disabled={selectedIndex === null || attemptMutation.isPending}
              onClick={() => void handleCheck()}
              className="min-w-[180px]"
            >
              {attemptMutation.isPending ? 'Đang chấm điểm...' : 'KIỂM TRA'}
            </TactileButton>
          </div>
        </div>
      )}

      {/* ── Animated Emerald / Crimson Result Drawer ── */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={cn(
              'fixed inset-x-0 bottom-0 z-40 border-t-2 px-4 py-5 shadow-[0_-16px_40px_rgba(0,0,0,0.5)] sm:px-6',
              result.correct ? 'border-duo-green bg-[#132920]' : 'border-duo-red bg-[#2E161B]'
            )}
          >
            <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                {result.correct ? (
                  <CheckCircle2 className="mt-0.5 size-8 shrink-0 text-duo-green" />
                ) : (
                  <XCircle className="mt-0.5 size-8 shrink-0 text-duo-red" />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      className={cn(
                        'font-display text-lg font-extrabold',
                        result.correct ? 'text-duo-green' : 'text-duo-red'
                      )}
                    >
                      {result.correct ? 'Chính xác tuyệt đối!' : 'Chưa chính xác! (-1 Tim)'}
                    </h2>
                    {result.correct && result.xpAwarded > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-duo-gold/20 px-2.5 py-0.5 font-display text-xs font-extrabold text-duo-gold">
                        <Zap className="size-3.5 fill-current" />+{result.xpAwarded} XP
                      </span>
                    )}
                    {result.correct && result.gemsAwarded > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-duo-blue/20 px-2.5 py-0.5 font-display text-xs font-extrabold text-duo-blue">
                        <Gem className="size-3.5 fill-current" />+{result.gemsAwarded}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-duo-text-body">
                    {result.explanation}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {result.correct ? (
                  <>
                    {lesson.nextLessonId && (
                      <TactileButton asChild variant="blue" size="md">
                        <Link href={`/lesson/${lesson.nextLessonId}`}>Bài tiếp</Link>
                      </TactileButton>
                    )}
                    <TactileButton asChild variant="green" size="lg">
                      <Link href="/learn">HOÀN THÀNH ➔</Link>
                    </TactileButton>
                  </>
                ) : (
                  <TactileButton variant="red" size="lg" onClick={handleRetry}>
                    Thử lại ngay
                    <ArrowRight className="size-4" />
                  </TactileButton>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Out of Hearts Refill Modal ── */}
      <Dialog open={noHeartsOpen} onOpenChange={setNoHeartsOpen}>
        <DialogContent className="max-w-md text-center">
          <div className="mx-auto flex flex-col items-center gap-3">
            <div className="flex size-16 items-center justify-center rounded-3xl border-2 border-duo-red/40 bg-duo-red/15">
              <Heart className="size-8 text-duo-red" />
            </div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-center">Bạn đã hết tim rồi!</DialogTitle>
              <DialogDescription className="text-center">
                Tim tự động hồi mỗi 30 phút, hoặc bạn có thể phục hồi đầy 5/5 tim ngay lập tức để
                tiếp tục chinh phục bài học này.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-2 flex w-full flex-col gap-2.5">
              <TactileButton
                variant="green"
                size="lg"
                fullWidth
                disabled={refillHeartsMutation.isPending}
                onClick={() => void handleRefillPractice()}
              >
                <Heart className="size-4 fill-current" />
                {refillHeartsMutation.isPending
                  ? 'Đang phục hồi...'
                  : 'Luyện tập phục hồi miễn phí (5/5)'}
              </TactileButton>

              <TactileButton
                variant="blue"
                size="md"
                fullWidth
                disabled={buyHeartsMutation.isPending}
                onClick={() => void handleBuyHearts()}
              >
                <Gem className="size-4 fill-current" />
                {buyHeartsMutation.isPending ? 'Đang mua...' : 'Mua Hồi Đầy Tim từ Cửa hàng'}
              </TactileButton>

              <TactileButton asChild variant="neutral" size="sm" fullWidth>
                <Link href="/learn">Quay về bản đồ học tập</Link>
              </TactileButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
