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
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/useAuth';
import {
  type SerializedSolve,
  useBatchSyncSolves,
  useClearSolveSession,
  useCreateSolve,
  useDeleteSolve,
  useSolvesList,
  useUpdateSolvePenalty,
} from '@/hooks/useSolves';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { useOfflineSolvesStore } from '@/stores/useOfflineSolvesStore';
import { useUIStore } from '@/stores/useUIStore';
import {
  type SolvePenalty,
  type WCACubeType,
  WCA_CUBES,
  WCA_CUBE_TYPES,
  calculateSessionStats,
  formatSolveTime,
  generateWCAScrambleForCube,
  getEffectiveTimeMs,
  isPersonalBest,
} from '@cubilingo/shared';
import {
  CloudOff,
  CloudUpload,
  Copy,
  RefreshCw,
  Timer as TimerIcon,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

type TimerPhase = 'idle' | 'inspecting' | 'holding' | 'ready' | 'running' | 'cooldown';

interface UnifiedSolveRow {
  key: string;
  serverId?: string;
  clientId?: string;
  cubeType: WCACubeType;
  scramble: string;
  rawTimeMs: number;
  penalty: SolvePenalty;
  isPb: boolean;
  solvedAt: string;
  synced: boolean;
}

export function WCATimerView() {
  const { isAuthenticated } = useAuth();
  const cubeType = useUIStore((s) => s.selectedCubeType);
  const setCubeType = useUIStore((s) => s.setSelectedCubeType);
  const useInspection = useUIStore((s) => s.useInspection);
  const setUseInspection = useUIStore((s) => s.setUseInspection);
  const holdDelayMs = useUIStore((s) => s.timerHoldDelayMs);

  const offlineSolves = useOfflineSolvesStore((s) => s.solves);
  const addOfflineSolve = useOfflineSolvesStore((s) => s.addSolve);
  const updateOfflinePenalty = useOfflineSolvesStore((s) => s.updatePenalty);
  const removeOfflineSolve = useOfflineSolvesStore((s) => s.removeSolve);
  const clearOfflineByCube = useOfflineSolvesStore((s) => s.clearByCubeType);
  const markOfflineSynced = useOfflineSolvesStore((s) => s.markSynced);

  const { data: serverSolvesData } = useSolvesList({
    cubeType,
    limit: 100,
    enabled: isAuthenticated,
  });
  const createSolveMutation = useCreateSolve();
  const batchSyncMutation = useBatchSyncSolves();
  const updatePenaltyMutation = useUpdateSolvePenalty();
  const deleteSolveMutation = useDeleteSolve();
  const clearSessionMutation = useClearSolveSession();

  const [scramble, setScramble] = useState<string>(() => generateWCAScrambleForCube(cubeType));
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [displayMs, setDisplayMs] = useState<number>(0);
  const [inspectionElapsedSec, setInspectionElapsedSec] = useState<number>(0);
  const [inspectionPenalty, setInspectionPenalty] = useState<SolvePenalty>('none');
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  // Monotonic refs for accurate rAF loop without React re-render drift
  const phaseRef = useRef<TimerPhase>('idle');
  const startTimeRef = useRef<number>(0);
  const inspectionStartRef = useRef<number>(0);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const warned8Ref = useRef<boolean>(false);
  const warned12Ref = useRef<boolean>(false);
  const inspectionPenaltyRef = useRef<SolvePenalty>('none');
  const scrambleRef = useRef<string>(scramble);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    scrambleRef.current = scramble;
  }, [scramble]);

  useEffect(() => {
    inspectionPenaltyRef.current = inspectionPenalty;
  }, [inspectionPenalty]);

  // Regenerate scramble when switching cube type
  useEffect(() => {
    setScramble(generateWCAScrambleForCube(cubeType));
  }, [cubeType]);

  // Auto batch sync unsynced offline solves when authenticated & online
  const unsyncedCount = useMemo(
    () => offlineSolves.filter((s) => !s.synced).length,
    [offlineSolves]
  );

  const syncOfflineQueue = useCallback(async () => {
    if (!isAuthenticated || batchSyncMutation.isPending) return;
    const unsynced = useOfflineSolvesStore.getState().getUnsyncedSolves();
    if (unsynced.length === 0) return;

    try {
      const res = await batchSyncMutation.mutateAsync({
        solves: unsynced.map((s) => ({
          clientId: s.clientId,
          cubeType: s.cubeType,
          timeMs: s.timeMs,
          scramble: s.scramble,
          penalty: s.penalty,
          inspectionUsed: s.inspectionUsed,
          solvedAt: s.solvedAt,
        })),
      });
      markOfflineSynced(unsynced.map((s) => s.clientId));
      if (res.syncedCount > 0) {
        toast.success(`Đã đồng bộ ${res.syncedCount} lượt giải offline (+${res.xpAwarded} XP)!`);
      }
    } catch {
      // Keep queued for next reconnect
    }
  }, [isAuthenticated, batchSyncMutation, markOfflineSynced]);

  useEffect(() => {
    if (isAuthenticated && unsyncedCount > 0) {
      void syncOfflineQueue();
    }
  }, [isAuthenticated, unsyncedCount, syncOfflineQueue]);

  useEffect(() => {
    const onOnline = () => {
      void syncOfflineQueue();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [syncOfflineQueue]);

  // Merge server solves + unsynced local solves for current cubeType
  const unifiedSolves = useMemo<UnifiedSolveRow[]>(() => {
    const serverItems: SerializedSolve[] = serverSolvesData?.items ?? [];
    const serverClientIds = new Set(
      serverItems.map((s) => s.clientId).filter((id): id is string => Boolean(id))
    );

    const localRows: UnifiedSolveRow[] = offlineSolves
      .filter((s) => s.cubeType === cubeType && !serverClientIds.has(s.clientId))
      .map((s) => ({
        key: s.clientId,
        clientId: s.clientId,
        cubeType: s.cubeType,
        scramble: s.scramble,
        rawTimeMs: s.timeMs,
        penalty: s.penalty,
        isPb: false,
        solvedAt: s.solvedAt,
        synced: s.synced,
      }));

    const serverRows: UnifiedSolveRow[] = serverItems.map((s) => ({
      key: s.id,
      serverId: s.id,
      clientId: s.clientId ?? undefined,
      cubeType: s.cubeType,
      scramble: s.scramble,
      rawTimeMs: s.rawTimeMs,
      penalty: s.penalty,
      isPb: s.isPb,
      solvedAt: s.solvedAt,
      synced: true,
    }));

    return [...localRows, ...serverRows].sort(
      (a, b) => Date.parse(b.solvedAt) - Date.parse(a.solvedAt)
    );
  }, [serverSolvesData, offlineSolves, cubeType]);

  const sessionStats = useMemo(
    () =>
      calculateSessionStats(
        unifiedSolves.map((s) => ({ timeMs: s.rawTimeMs, penalty: s.penalty }))
      ),
    [unifiedSolves]
  );

  const latestSolve = unifiedSolves[0] ?? null;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearHoldTimeout = useCallback(() => {
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const commitSolve = useCallback(
    async (rawMs: number, penalty: SolvePenalty) => {
      const clampedMs = Math.max(100, Math.round(rawMs));
      const usedScramble = scrambleRef.current;

      const previousEntries = unifiedSolves.map((s) => ({
        timeMs: s.rawTimeMs,
        penalty: s.penalty,
      }));
      const pbHit = isPersonalBest({ timeMs: clampedMs, penalty }, previousEntries);

      const savedLocal = addOfflineSolve({
        cubeType,
        timeMs: clampedMs,
        scramble: usedScramble,
        penalty,
        inspectionUsed: useInspection,
      });

      setScramble(generateWCAScrambleForCube(cubeType));

      if (pbHit) {
        audioService.playSound('pbFanfare');
        const eff = getEffectiveTimeMs(clampedMs, penalty);
        toast.success(`KỶ LỤC CÁ NHÂN MỚI (${cubeType}): ${formatSolveTime(eff, penalty)}!`, {
          duration: 4500,
        });
      } else {
        audioService.playSound('success');
      }

      if (isAuthenticated) {
        try {
          const res = await createSolveMutation.mutateAsync({
            clientId: savedLocal.clientId,
            cubeType,
            timeMs: clampedMs,
            scramble: usedScramble,
            penalty,
            inspectionUsed: useInspection,
            solvedAt: savedLocal.solvedAt,
          });
          markOfflineSynced([savedLocal.clientId]);
          if (res.isPb && !pbHit) {
            audioService.playSound('pbFanfare');
            toast.success(`Kỷ lục cá nhân mới! +${res.xpAwarded} XP!`);
          }
        } catch {
          // Remains in offline queue for automatic batch sync
        }
      }
    },
    [
      unifiedSolves,
      addOfflineSolve,
      cubeType,
      useInspection,
      isAuthenticated,
      createSolveMutation,
      markOfflineSynced,
    ]
  );

  // Inspection rAF tick
  const startInspection = useCallback(() => {
    stopRaf();
    inspectionStartRef.current = performance.now();
    warned8Ref.current = false;
    warned12Ref.current = false;
    setInspectionElapsedSec(0);
    setInspectionPenalty('none');
    inspectionPenaltyRef.current = 'none';
    setPhase('inspecting');
    phaseRef.current = 'inspecting';

    const tick = () => {
      if (
        phaseRef.current !== 'inspecting' &&
        phaseRef.current !== 'holding' &&
        phaseRef.current !== 'ready'
      ) {
        return;
      }
      const elapsedSec = (performance.now() - inspectionStartRef.current) / 1000;
      setInspectionElapsedSec(elapsedSec);

      if (elapsedSec >= 8 && !warned8Ref.current) {
        warned8Ref.current = true;
        audioService.playSound('inspectionWarn');
      }
      if (elapsedSec >= 12 && !warned12Ref.current) {
        warned12Ref.current = true;
        audioService.playSound('inspectionWarn');
      }

      if (elapsedSec >= 17) {
        setInspectionPenalty('DNF');
        inspectionPenaltyRef.current = 'DNF';
      } else if (elapsedSec >= 15) {
        setInspectionPenalty('+2');
        inspectionPenaltyRef.current = '+2';
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [stopRaf]);

  const startRunning = useCallback(() => {
    stopRaf();
    startTimeRef.current = performance.now();
    setDisplayMs(0);
    setPhase('running');
    phaseRef.current = 'running';

    const tick = () => {
      if (phaseRef.current !== 'running') return;
      setDisplayMs(performance.now() - startTimeRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopRaf]);

  const beginHold = useCallback(() => {
    clearHoldTimeout();
    setPhase('holding');
    phaseRef.current = 'holding';
    holdTimerRef.current = setTimeout(
      () => {
        if (phaseRef.current === 'holding') {
          audioService.playSound('timerReady');
          setPhase('ready');
          phaseRef.current = 'ready';
        }
      },
      Math.max(150, holdDelayMs)
    );
  }, [clearHoldTimeout, holdDelayMs]);

  const handlePressDown = useCallback(() => {
    const current = phaseRef.current;

    if (current === 'running') {
      stopRaf();
      const finalMs = performance.now() - startTimeRef.current;
      setDisplayMs(finalMs);
      setPhase('cooldown');
      phaseRef.current = 'cooldown';
      void commitSolve(finalMs, inspectionPenaltyRef.current);
      return;
    }

    if (current === 'idle') {
      if (useInspection) {
        startInspection();
      } else {
        setInspectionPenalty('none');
        inspectionPenaltyRef.current = 'none';
        beginHold();
      }
      return;
    }

    if (current === 'inspecting') {
      beginHold();
    }
  }, [stopRaf, commitSolve, useInspection, startInspection, beginHold]);

  const handlePressUp = useCallback(() => {
    const current = phaseRef.current;

    if (current === 'cooldown') {
      setPhase('idle');
      phaseRef.current = 'idle';
      return;
    }

    if (current === 'holding') {
      clearHoldTimeout();
      if (useInspection && inspectionStartRef.current > 0) {
        setPhase('inspecting');
        phaseRef.current = 'inspecting';
      } else {
        setPhase('idle');
        phaseRef.current = 'idle';
      }
      return;
    }

    if (current === 'ready') {
      clearHoldTimeout();
      startRunning();
    }
  }, [clearHoldTimeout, useInspection, startRunning]);

  // Keyboard listener (Spacebar, guarding e.repeat & focused inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
          (target.tagName === 'BUTTON' && target.dataset.timerPad !== 'true'))
      ) {
        return;
      }

      if (phaseRef.current === 'running') {
        e.preventDefault();
        handlePressDown();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        handlePressDown();
      } else if (e.key === 'Escape' && phaseRef.current !== 'idle') {
        stopRaf();
        clearHoldTimeout();
        setPhase('idle');
        phaseRef.current = 'idle';
        setDisplayMs(0);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || phaseRef.current === 'cooldown') {
        handlePressUp();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handlePressDown, handlePressUp, stopRaf, clearHoldTimeout]);

  useEffect(() => {
    return () => {
      stopRaf();
      clearHoldTimeout();
    };
  }, [stopRaf, clearHoldTimeout]);

  const handleUpdatePenalty = async (row: UnifiedSolveRow, penalty: SolvePenalty) => {
    audioService.playSound('click');
    const nextPenalty: SolvePenalty = row.penalty === penalty ? 'none' : penalty;
    if (row.clientId) {
      updateOfflinePenalty(row.clientId, nextPenalty);
    }
    if (row.serverId && isAuthenticated) {
      try {
        await updatePenaltyMutation.mutateAsync({ id: row.serverId, penalty: nextPenalty });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Không thể cập nhật phạt.');
      }
    }
  };

  const handleDeleteSolve = async (row: UnifiedSolveRow) => {
    audioService.playSound('click');
    if (row.clientId) {
      removeOfflineSolve(row.clientId);
    }
    if (row.serverId && isAuthenticated) {
      try {
        await deleteSolveMutation.mutateAsync(row.serverId);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Không thể xóa lượt giải.');
      }
    }
  };

  const handleClearSession = async () => {
    clearOfflineByCube(cubeType);
    const activeSessionId = serverSolvesData?.items[0]?.sessionId;
    if (activeSessionId && isAuthenticated) {
      try {
        await clearSessionMutation.mutateAsync(activeSessionId);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Không thể xóa phiên trên máy chủ.');
      }
    }
    setDisplayMs(0);
    setClearDialogOpen(false);
    toast.success(`Đã xóa toàn bộ phiên bấm giờ ${cubeType}.`);
  };

  const handleCopyScramble = async () => {
    try {
      await navigator.clipboard.writeText(scramble);
      toast.success('Đã sao chép chuỗi Scramble!');
    } catch {
      toast.error('Không thể sao chép vào clipboard.');
    }
  };

  const remainingInspection = Math.max(0, Math.ceil(15 - inspectionElapsedSec));

  const timerDisplayText = (() => {
    if (phase === 'inspecting' || (useInspection && (phase === 'holding' || phase === 'ready'))) {
      if (inspectionPenalty === 'DNF') return 'DNF';
      if (inspectionPenalty === '+2') return '+2';
      return `${remainingInspection}`;
    }
    if (phase === 'running') {
      return formatSolveTime(displayMs);
    }
    if (latestSolve && displayMs > 0) {
      return formatSolveTime(
        getEffectiveTimeMs(latestSolve.rawTimeMs, latestSolve.penalty),
        latestSolve.penalty
      );
    }
    return formatSolveTime(displayMs);
  })();

  const timerColorClass = (() => {
    if (phase === 'ready') return 'text-duo-green';
    if (phase === 'holding') return 'text-duo-red';
    if (phase === 'inspecting') {
      if (inspectionPenalty !== 'none') return 'text-duo-red';
      if (remainingInspection <= 3) return 'text-duo-orange';
      return 'text-duo-gold';
    }
    if (phase === 'running') return 'text-white';
    return 'text-white';
  })();

  const statusHint = (() => {
    if (phase === 'running') return 'Nhấn phím bất kỳ hoặc chạm để DỪNG';
    if (phase === 'ready') return 'Thả tay để BẮT ĐẦU giải!';
    if (phase === 'holding') return 'Giữ yên cho đến khi chuyển Xanh lá...';
    if (phase === 'inspecting') return 'Đang quan sát 15s WCA • Giữ Space hoặc chạm để sẵn sàng';
    return useInspection
      ? 'Nhấn Space hoặc chạm vùng bấm giờ để bắt đầu 15s quan sát WCA'
      : 'Giữ phím Space (hoặc chạm giữ 0.3s) để sẵn sàng bấm giờ';
  })();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-8 lg:flex-row lg:items-start">
      {/* ── Main Timer Column ── */}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* Cube Selector + Inspection Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {WCA_CUBE_TYPES.map((type) => {
              const cfg = WCA_CUBES[type];
              const active = cubeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  disabled={phase !== 'idle'}
                  onClick={() => {
                    audioService.playSound('click');
                    setCubeType(type);
                    setDisplayMs(0);
                  }}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 font-display text-xs font-extrabold tracking-wider transition-all disabled:opacity-50',
                    active
                      ? 'border-duo-green-dark bg-duo-green text-white tactile-shadow-green'
                      : 'border-duo-card-light-border bg-duo-card text-duo-text-muted hover:text-white tactile-shadow-neutral'
                  )}
                >
                  <span>{cfg.icon}</span>
                  <span>{cfg.badge}</span>
                </button>
              );
            })}
          </div>

          <label
            htmlFor="wca-inspection-switch"
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-duo-border bg-duo-card px-3.5 py-2"
          >
            <span className="font-display text-xs font-extrabold text-duo-text-body">
              Quan sát 15s WCA
            </span>
            <Switch
              id="wca-inspection-switch"
              checked={useInspection}
              disabled={phase !== 'idle'}
              onCheckedChange={setUseInspection}
              aria-label="Bật tắt 15 giây quan sát WCA"
            />
          </label>
        </div>

        {/* Scramble Card */}
        <TactileCard className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-xs font-extrabold tracking-wider text-duo-blue uppercase">
              Scramble chuẩn WCA • {WCA_CUBES[cubeType].movesHint}
            </span>
            <div className="flex items-center gap-2">
              <TactileButton
                size="sm"
                variant="neutral"
                disabled={phase !== 'idle'}
                onClick={() => void handleCopyScramble()}
              >
                <Copy className="size-3.5" />
                Chép
              </TactileButton>
              <TactileButton
                size="sm"
                variant="blue"
                disabled={phase !== 'idle'}
                onClick={() => setScramble(generateWCAScrambleForCube(cubeType))}
              >
                <RefreshCw className="size-3.5" />
                Đổi mới
              </TactileButton>
            </div>
          </div>
          <p className="mt-3 text-center font-mono text-base font-extrabold leading-relaxed tracking-wide text-white sm:text-xl">
            {scramble}
          </p>
        </TactileCard>

        {/* Interactive Timer Pad */}
        <button
          type="button"
          data-timer-pad="true"
          aria-label="Vùng bấm giờ WCA"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            e.preventDefault();
            handlePressDown();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            handlePressUp();
          }}
          onPointerCancel={handlePressUp}
          className={cn(
            'relative flex min-h-[290px] w-full cursor-pointer select-none flex-col items-center justify-center rounded-3xl border-2 p-6 text-center transition-colors sm:min-h-[340px]',
            phase === 'ready'
              ? 'border-duo-green bg-duo-green/10'
              : phase === 'holding'
                ? 'border-duo-red bg-duo-red/10'
                : phase === 'inspecting'
                  ? 'border-duo-gold bg-duo-gold/10'
                  : 'border-duo-card-light-border bg-duo-card tactile-card-shadow'
          )}
        >
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-duo-border bg-duo-bg/80 px-3 py-1 font-display text-[11px] font-extrabold tracking-wider text-duo-text-muted uppercase">
            <TimerIcon className="size-3.5 text-duo-orange" />
            {phase === 'running'
              ? 'Đang bấm giờ'
              : phase === 'inspecting'
                ? 'Quan sát WCA'
                : phase === 'ready'
                  ? 'Sẵn sàng!'
                  : WCA_CUBES[cubeType].name}
          </p>

          <div
            className={cn(
              'font-mono text-7xl font-extrabold tracking-tight tabular-nums transition-colors sm:text-8xl md:text-9xl',
              timerColorClass
            )}
          >
            {timerDisplayText}
          </div>

          <p className="mt-4 text-xs font-bold text-duo-text-muted sm:text-sm">{statusHint}</p>
        </button>

        {/* Quick Post-Solve Penalty Actions */}
        {latestSolve && phase === 'idle' && (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <TactileButton
              size="sm"
              variant={latestSolve.penalty === '+2' ? 'orange' : 'neutral'}
              onClick={() => void handleUpdatePenalty(latestSolve, '+2')}
            >
              +2 Giây
            </TactileButton>
            <TactileButton
              size="sm"
              variant={latestSolve.penalty === 'DNF' ? 'red' : 'neutral'}
              onClick={() => void handleUpdatePenalty(latestSolve, 'DNF')}
            >
              DNF
            </TactileButton>
            <TactileButton
              size="sm"
              variant="ghost"
              onClick={() => void handleDeleteSolve(latestSolve)}
            >
              <Trash2 className="size-3.5 text-duo-red" />
              Xóa lượt vừa rồi
            </TactileButton>
          </div>
        )}
      </div>

      {/* ── Session Stats & History Sidebar ── */}
      <aside className="flex w-full shrink-0 flex-col gap-5 lg:w-[350px]">
        {/* Sync status pill */}
        {unsyncedCount > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-duo-orange/40 bg-duo-orange/10 px-4 py-2.5 text-xs font-extrabold text-duo-orange">
            <span className="inline-flex items-center gap-1.5">
              <CloudOff className="size-4" />
              {unsyncedCount} lượt chưa đồng bộ
            </span>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => void syncOfflineQueue()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-duo-orange px-2.5 py-1 text-[11px] text-white"
              >
                <CloudUpload className="size-3.5" />
                Đồng bộ
              </button>
            )}
          </div>
        )}

        {/* Stats Grid: PB, Mean, Ao5, Ao12 */}
        <TactileCard>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-extrabold text-white">
              Thống kê phiên ({cubeType})
            </h2>
            <Trophy className="size-4 text-duo-gold" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
              <p className="text-[11px] font-extrabold text-duo-text-muted uppercase">
                Tốt nhất (PB)
              </p>
              <p className="mt-1 font-mono text-xl font-extrabold text-duo-gold tabular-nums">
                {formatSolveTime(sessionStats.bestMs)}
              </p>
            </div>
            <div className="rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
              <p className="text-[11px] font-extrabold text-duo-text-muted uppercase">Trung bình</p>
              <p className="mt-1 font-mono text-xl font-extrabold text-white tabular-nums">
                {formatSolveTime(sessionStats.meanMs)}
              </p>
            </div>
            <div className="rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
              <p className="text-[11px] font-extrabold text-duo-text-muted uppercase">Ao5 (WCA)</p>
              <p className="mt-1 font-mono text-xl font-extrabold text-duo-green tabular-nums">
                {formatSolveTime(sessionStats.ao5Ms)}
              </p>
            </div>
            <div className="rounded-2xl border border-duo-border bg-duo-bg/80 p-3">
              <p className="text-[11px] font-extrabold text-duo-text-muted uppercase">Ao12 (WCA)</p>
              <p className="mt-1 font-mono text-xl font-extrabold text-duo-blue tabular-nums">
                {formatSolveTime(sessionStats.ao12Ms)}
              </p>
            </div>
          </div>
        </TactileCard>

        {/* Solves History */}
        <TactileCard className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-white">
              Lịch sử ({unifiedSolves.length})
            </h3>
            {unifiedSolves.length > 0 && (
              <button
                type="button"
                onClick={() => setClearDialogOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-duo-red hover:underline"
              >
                <Trash2 className="size-3.5" />
                Xóa phiên
              </button>
            )}
          </div>

          {unifiedSolves.length === 0 ? (
            <p className="py-6 text-center text-xs font-semibold text-duo-text-muted">
              Chưa có lượt giải nào cho {cubeType}. Hãy bấm Space để bắt đầu!
            </p>
          ) : (
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {unifiedSolves.map((row, index) => {
                const eff = getEffectiveTimeMs(row.rawTimeMs, row.penalty);
                const solveNumber = unifiedSolves.length - index;
                return (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-duo-border bg-duo-bg/75 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 font-mono text-[11px] font-bold text-duo-text-subtle tabular-nums">
                        #{solveNumber}
                      </span>
                      <span
                        className={cn(
                          'font-mono text-sm font-extrabold tabular-nums',
                          row.penalty === 'DNF'
                            ? 'text-duo-red'
                            : row.isPb
                              ? 'text-duo-gold'
                              : 'text-white'
                        )}
                      >
                        {formatSolveTime(eff, row.penalty)}
                      </span>
                      {row.isPb && (
                        <span className="rounded-md bg-duo-gold/20 px-1.5 py-0.5 text-[10px] font-extrabold text-duo-gold">
                          PB
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleUpdatePenalty(row, '+2')}
                        className={cn(
                          'cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-extrabold transition-colors',
                          row.penalty === '+2'
                            ? 'bg-duo-orange text-white'
                            : 'bg-duo-card text-duo-text-muted hover:text-white'
                        )}
                      >
                        +2
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleUpdatePenalty(row, 'DNF')}
                        className={cn(
                          'cursor-pointer rounded-lg px-2 py-1 font-mono text-[11px] font-extrabold transition-colors',
                          row.penalty === 'DNF'
                            ? 'bg-duo-red text-white'
                            : 'bg-duo-card text-duo-text-muted hover:text-white'
                        )}
                      >
                        DNF
                      </button>
                      <button
                        type="button"
                        aria-label={`Xóa lượt giải #${solveNumber}`}
                        onClick={() => void handleDeleteSolve(row)}
                        className="cursor-pointer rounded-lg p-1 text-duo-text-muted hover:bg-duo-red/15 hover:text-duo-red"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TactileCard>
      </aside>

      {/* Clear Session AlertDialog */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa toàn bộ phiên bấm giờ {cubeType}?</AlertDialogTitle>
            <AlertDialogDescription>
              Tất cả lượt giải trong phiên {cubeType} hiện tại sẽ bị xóa vĩnh viễn và không thể hoàn
              tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleClearSession()}>
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
