'use client';

import { MascotAvatar, type MascotVariant } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import {
  ChestRewardDialog,
  LessonNodeDialog,
  ResetProgressAlertDialog,
  SectionSelectorDialog,
  UnitGuideDialog,
} from '@/components/features/learn/LearnDialogs';
import { QuestNode } from '@/components/features/learn/QuestNode';
import { useAuth } from '@/hooks/useAuth';
import {
  type CurriculumLessonNode,
  type CurriculumUnit,
  useClaimChest,
  useCurriculumSections,
  useDailyQuests,
  useResetCurriculumProgress,
} from '@/hooks/useCurriculum';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

const NODE_OFFSETS_PX = [0, -68, -92, -32, 46] as const;
const NODE_STEP_Y = 128;
const SIDE_MASCOTS: readonly MascotVariant[] = ['lily', 'super', 'lilyPhone', 'lilyStand', 'chest'];

const CUBI_TIPS = [
  'Hãy luôn đặt tâm Trắng ở đáy (D) sau khi xong Dấu Cộng Trắng để tối ưu tầm nhìn F2L!',
  'Đừng cố xoay quá nhanh ngay từ đầu — xoay đều tay (Lookahead) giúp giảm ngay 5–8 giây.',
  "Thuộc kỹ 4 nhịp Sexy Move (R U R' U') sẽ mở khóa hơn 40% công thức OLL và PLL.",
];

export function LearnMapView() {
  const { isAuthenticated } = useAuth();
  const { data: curriculum, isLoading, isError, refetch } = useCurriculumSections();
  const { data: dailyQuests } = useDailyQuests(isAuthenticated);
  const claimChestMutation = useClaimChest();
  const resetProgressMutation = useResetCurriculumProgress();

  const [activeSectionNum, setActiveSectionNum] = useState<number>(1);
  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);
  const [selectedNode, setSelectedNode] = useState<{
    lesson: CurriculumLessonNode;
    unit: CurriculumUnit;
  } | null>(null);
  const [guideUnit, setGuideUnit] = useState<CurriculumUnit | null>(null);
  const [chestLesson, setChestLesson] = useState<CurriculumLessonNode | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const sections = curriculum?.sections ?? [];

  const activeSection = useMemo(
    () => sections.find((s) => s.sectionNum === activeSectionNum) ?? sections[0] ?? null,
    [sections, activeSectionNum]
  );

  const handleClaimChest = async (lessonId: string) => {
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để mở rương thưởng và nhận XP/Đá quý!');
      setChestLesson(null);
      return;
    }
    try {
      const res = await claimChestMutation.mutateAsync(lessonId);
      audioService.playSound('pbFanfare');
      toast.success(
        res.alreadyClaimed
          ? 'Bạn đã mở rương này trước đó!'
          : `Mở rương thành công! +${res.xpAwarded} XP & +${res.gemsAwarded} Đá quý!`
      );
      setChestLesson(null);
    } catch (err) {
      audioService.playSound('failure');
      toast.error(err instanceof Error ? err.message : 'Không thể mở rương lúc này.');
    }
  };

  const handleResetProgress = async () => {
    try {
      await resetProgressMutation.mutateAsync();
      audioService.playSound('click');
      toast.success('Đã đặt lại tiến độ học tập CFOP về ban đầu.');
      setResetOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể đặt lại tiến độ.');
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-5">
          <div className="h-24 animate-pulse rounded-3xl border-2 border-duo-border bg-duo-card" />
          <div className="h-96 animate-pulse rounded-3xl border-2 border-duo-border bg-duo-card" />
        </div>
        <div className="h-80 w-full animate-pulse rounded-3xl border-2 border-duo-border bg-duo-card lg:w-[340px]" />
      </div>
    );
  }

  if (isError || !activeSection) {
    return (
      <TactileCard className="mx-auto max-w-xl text-center">
        <p className="font-display text-lg font-extrabold text-white">
          Không thể tải bản đồ học tập CFOP
        </p>
        <p className="mt-1 text-sm font-semibold text-duo-text-muted">
          Kiểm tra kết nối máy chủ API và thử lại nhé.
        </p>
        <TactileButton variant="blue" className="mt-4" onClick={() => void refetch()}>
          Thử tải lại
        </TactileButton>
      </TactileCard>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-10 lg:flex-row lg:items-start">
      {/* ── Main Winding Path Column ── */}
      <div className="min-w-0 flex-1 space-y-6">
        {/* Sticky Section Switcher Header */}
        <div className="sticky top-16 z-20 rounded-3xl border-2 border-duo-card-light-border bg-duo-card/95 p-4 backdrop-blur-md tactile-card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSectionDialogOpen(true)}
              className="flex cursor-pointer items-center gap-3 text-left transition-opacity hover:opacity-90"
            >
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold text-white shadow-inner"
                style={{
                  backgroundColor: activeSection.accentColor,
                  boxShadow: `0 4px 0 ${activeSection.bevelColor}`,
                }}
              >
                {activeSection.sectionNum}
              </span>
              <div>
                <p
                  className="font-display text-[11px] font-extrabold tracking-wider uppercase"
                  style={{ color: activeSection.accentColor }}
                >
                  PHẦN {activeSection.sectionNum} • {activeSection.phaseName}
                </p>
                <div className="flex items-center gap-1.5">
                  <h1 className="font-display text-lg font-extrabold text-white sm:text-xl">
                    {activeSection.title}
                  </h1>
                  <ChevronDown className="size-4 text-duo-text-muted" />
                </div>
              </div>
            </button>

            <div className="flex items-center gap-2">
              <TactileButton size="sm" variant="neutral" onClick={() => setSectionDialogOpen(true)}>
                Đổi Phần
              </TactileButton>
              {isAuthenticated && (curriculum?.completedCount ?? 0) > 0 && (
                <TactileButton
                  size="sm"
                  variant="ghost"
                  onClick={() => setResetOpen(true)}
                  aria-label="Đặt lại tiến độ học"
                  title="Đặt lại tiến độ"
                >
                  <RotateCcw className="size-4" />
                </TactileButton>
              )}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <ProgressCandyBar
              value={activeSection.completedLessonsCount}
              max={activeSection.totalLessonsCount}
              color="green"
              size="sm"
              label={`Tiến độ Phần ${activeSection.sectionNum}`}
            />
            <span className="shrink-0 font-mono text-xs font-extrabold text-duo-gold tabular-nums">
              {activeSection.completedLessonsCount}/{activeSection.totalLessonsCount}
            </span>
          </div>
        </div>

        {/* Units & Winding Cubic-Bezier SVG Paths */}
        <div className="space-y-10">
          {activeSection.units.map((unit, unitIdx) => {
            const direction = unitIdx % 2 === 0 ? 1 : -1;
            const mascotVariant = SIDE_MASCOTS[unitIdx % SIDE_MASCOTS.length] ?? 'lily';
            const mascotOnRight = unitIdx % 2 === 0;
            const svgWidth = 340;
            const centerX = svgWidth / 2;
            const nodeCoords = unit.lessons.map((_, idx) => ({
              x: centerX + (NODE_OFFSETS_PX[idx % NODE_OFFSETS_PX.length] ?? 0) * direction,
              y: 56 + idx * NODE_STEP_Y,
            }));
            const totalHeight = Math.max(200, 56 + (unit.lessons.length - 1) * NODE_STEP_Y + 72);

            return (
              <section key={unit.id} className="space-y-6">
                {/* Unit Banner */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-white/10 p-5 text-white"
                  style={{
                    backgroundColor: unit.accentColor,
                    boxShadow: `0 6px 0 ${unit.bevelColor}`,
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-xs font-extrabold tracking-wider text-white/85 uppercase">
                      UNIT {unit.unitNum} • {unit.phaseName}
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-extrabold">{unit.title}</h2>
                    <p className="mt-0.5 text-xs font-bold text-white/90">{unit.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      audioService.playSound('click');
                      setGuideUnit(unit);
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl border-2 border-white/30 bg-black/20 px-4 py-2.5 font-display text-xs font-extrabold tracking-wider text-white uppercase transition-colors hover:bg-black/30"
                  >
                    <BookOpen className="size-4" />
                    Sổ tay
                  </button>
                </div>

                {/* Winding Path Arena */}
                <div className="relative mx-auto flex w-full max-w-lg items-center justify-center py-4">
                  {/* Side Mascot */}
                  <div
                    className={cn(
                      'pointer-events-none absolute top-1/2 hidden -translate-y-1/2 sm:block',
                      mascotOnRight ? 'right-2' : 'left-2'
                    )}
                  >
                    <MascotAvatar
                      variant={mascotVariant}
                      size={112}
                      className="drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
                    />
                  </div>

                  {/* Relative container for SVG curves + positioned QuestNodes */}
                  <div className="relative" style={{ width: svgWidth, height: totalHeight }}>
                    {/* Cubic-Bezier Winding Path SVG */}
                    <svg
                      aria-hidden="true"
                      width={svgWidth}
                      height={totalHeight}
                      viewBox={`0 0 ${svgWidth} ${totalHeight}`}
                      className="pointer-events-none absolute inset-0"
                    >
                      {nodeCoords.slice(0, -1).map((from, idx) => {
                        const to = nodeCoords[idx + 1];
                        if (!to) return null;
                        const prevLesson = unit.lessons[idx];
                        const isLit = prevLesson?.completed;
                        const cpY1 = from.y + NODE_STEP_Y * 0.55;
                        const cpY2 = to.y - NODE_STEP_Y * 0.55;
                        const d = `M ${from.x} ${from.y} C ${from.x} ${cpY1}, ${to.x} ${cpY2}, ${to.x} ${to.y}`;
                        return (
                          <path
                            key={`${unit.id}-seg-${idx}`}
                            d={d}
                            fill="none"
                            stroke={isLit ? unit.accentColor : '#25343E'}
                            strokeWidth={isLit ? 10 : 8}
                            strokeLinecap="round"
                            strokeDasharray={isLit ? undefined : '12 12'}
                            opacity={isLit ? 0.9 : 0.8}
                          />
                        );
                      })}
                    </svg>

                    {/* Quest Nodes */}
                    {unit.lessons.map((lesson, idx) => {
                      const pos = nodeCoords[idx];
                      if (!pos) return null;
                      return (
                        <div
                          key={lesson.id}
                          className="absolute -translate-x-1/2 -translate-y-1/2"
                          style={{ left: pos.x, top: pos.y }}
                        >
                          <QuestNode
                            lesson={lesson}
                            accentColor={unit.accentColor}
                            bevelColor={unit.bevelColor}
                            onSelect={(clicked) => setSelectedNode({ lesson: clicked, unit })}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* ── Right Rail ── */}
      <aside className="flex w-full shrink-0 flex-col gap-5 lg:sticky lg:top-20 lg:w-[340px]">
        {/* 5-Phase CFOP Tracker */}
        <TactileCard>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-white">
              Lộ trình 5 Giai đoạn CFOP
            </h3>
            <span className="font-mono text-xs font-extrabold text-duo-green tabular-nums">
              {curriculum?.completedCount ?? 0}/{curriculum?.totalLessons ?? 125}
            </span>
          </div>

          <div className="space-y-2.5">
            {sections.map((sec) => {
              const isSelected = sec.sectionNum === activeSection.sectionNum;
              const pct =
                sec.totalLessonsCount > 0
                  ? Math.round((sec.completedLessonsCount / sec.totalLessonsCount) * 100)
                  : 0;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    audioService.playSound('click');
                    setActiveSectionNum(sec.sectionNum);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-3 text-left transition-colors',
                    isSelected
                      ? 'border-duo-blue bg-duo-blue/10'
                      : 'border-duo-border bg-duo-bg/75 hover:border-duo-card-light-border'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-extrabold text-white">
                      {sec.sectionNum}. {sec.phaseName}
                    </span>
                    <span className="font-mono text-[11px] font-extrabold text-duo-text-muted tabular-nums">
                      {sec.completedLessonsCount}/{sec.totalLessonsCount}
                    </span>
                  </div>
                  <ProgressCandyBar
                    value={pct}
                    max={100}
                    color={pct === 100 ? 'gold' : isSelected ? 'blue' : 'green'}
                    size="sm"
                    label={sec.phaseName}
                  />
                </button>
              );
            })}
          </div>
        </TactileCard>

        {/* Daily Quests Card */}
        <TactileCard>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-white">Nhiệm vụ hàng ngày</h3>
            <Trophy className="size-4 text-duo-gold" />
          </div>
          {!isAuthenticated ? (
            <div className="rounded-2xl border border-duo-border bg-duo-bg/75 p-3.5 text-center">
              <p className="text-xs font-semibold text-duo-text-muted">
                Đăng nhập để lưu tiến độ 125 bài học và mở khóa rương báu!
              </p>
              <TactileButton asChild size="sm" variant="blue" className="mt-3">
                <Link href="/login">Đăng nhập ngay</Link>
              </TactileButton>
            </div>
          ) : dailyQuests?.quests && dailyQuests.quests.length > 0 ? (
            <div className="space-y-2.5">
              {dailyQuests.quests.map((q) => (
                <div key={q.id} className="rounded-2xl border border-duo-border bg-duo-bg/75 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">{q.title}</span>
                    {q.completed ? (
                      <CheckCircle2 className="size-4 shrink-0 text-duo-green" />
                    ) : (
                      <span className="font-mono text-[11px] font-extrabold text-duo-gold">
                        +{q.xpReward} XP
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressCandyBar
                      value={q.progress}
                      max={q.targetValue}
                      color={q.completed ? 'green' : 'gold'}
                      size="sm"
                      label={q.title}
                    />
                    <span className="font-mono text-[11px] font-bold text-duo-text-muted tabular-nums">
                      {q.progress}/{q.targetValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-semibold text-duo-text-muted">Đang tải nhiệm vụ...</p>
          )}
        </TactileCard>

        {/* Cubi Tips */}
        <TactileCard accentTop="gold">
          <div className="flex items-start gap-3">
            <MascotAvatar variant="owl" size={56} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-duo-gold uppercase">
                <Lightbulb className="size-3.5" />
                Mẹo từ Cubi
              </div>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-duo-text-body">
                {CUBI_TIPS[tipIndex]}
              </p>
              <button
                type="button"
                onClick={() => setTipIndex((i) => (i + 1) % CUBI_TIPS.length)}
                className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-extrabold text-duo-blue hover:underline"
              >
                <Sparkles className="size-3" />
                Xem mẹo tiếp theo
              </button>
            </div>
          </div>
        </TactileCard>
      </aside>

      {/* ── Radix Dialogs ── */}
      <SectionSelectorDialog
        open={sectionDialogOpen}
        onOpenChange={setSectionDialogOpen}
        sections={sections}
        activeSectionNum={activeSection.sectionNum}
        onSelectSection={setActiveSectionNum}
      />

      <LessonNodeDialog
        lesson={selectedNode?.lesson ?? null}
        unit={selectedNode?.unit ?? null}
        onClose={() => setSelectedNode(null)}
        onOpenChest={(lesson) => {
          setSelectedNode(null);
          setChestLesson(lesson);
        }}
      />

      <UnitGuideDialog unit={guideUnit} onClose={() => setGuideUnit(null)} />

      <ChestRewardDialog
        lesson={chestLesson}
        isClaiming={claimChestMutation.isPending}
        onClaim={handleClaimChest}
        onClose={() => setChestLesson(null)}
      />

      <ResetProgressAlertDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        isResetting={resetProgressMutation.isPending}
        onConfirm={() => void handleResetProgress()}
      />
    </div>
  );
}
