'use client';

import { KeycapBadge } from '@/components/cubilingo/KeycapBadge';
import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type {
  CurriculumLessonNode,
  CurriculumSection,
  CurriculumUnit,
} from '@/hooks/useCurriculum';
import { cn } from '@/lib/utils';
import { ArrowRight, BookOpen, CheckCircle2, Gem, Gift, Lock, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';

export function SectionSelectorDialog({
  open,
  onOpenChange,
  sections,
  activeSectionNum,
  onSelectSection,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: CurriculumSection[];
  activeSectionNum: number;
  onSelectSection: (sectionNum: number) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chọn Phần Học CFOP (5 Giai Đoạn)</DialogTitle>
          <DialogDescription>
            Lộ trình từ cơ bản đến chuyên nghiệp gồm 5 Phần • 25 Unit • 125 Bài học tương tác 3D.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-3">
          {sections.map((sec) => {
            const isActive = sec.sectionNum === activeSectionNum;
            const pct =
              sec.totalLessonsCount > 0
                ? Math.round((sec.completedLessonsCount / sec.totalLessonsCount) * 100)
                : 0;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  onSelectSection(sec.sectionNum);
                  onOpenChange(false);
                }}
                className={cn(
                  'flex w-full cursor-pointer flex-col gap-2 rounded-2xl border-2 p-4 text-left transition-all',
                  isActive
                    ? 'border-duo-green bg-duo-green/10'
                    : 'border-duo-border bg-duo-bg/75 hover:border-duo-card-light-border'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex size-7 items-center justify-center rounded-xl font-display text-xs font-extrabold text-white"
                      style={{ backgroundColor: sec.accentColor }}
                    >
                      {sec.sectionNum}
                    </span>
                    <div>
                      <p className="font-display text-sm font-extrabold text-white">{sec.title}</p>
                      <p className="text-xs font-semibold text-duo-text-muted">{sec.phaseName}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-duo-gold tabular-nums">
                    {sec.completedLessonsCount}/{sec.totalLessonsCount}
                  </span>
                </div>
                <p className="text-xs font-semibold text-duo-text-muted">{sec.description}</p>
                <ProgressCandyBar
                  value={pct}
                  max={100}
                  color={pct === 100 ? 'gold' : 'green'}
                  size="sm"
                  label={sec.title}
                />
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function LessonNodeDialog({
  lesson,
  unit,
  onClose,
  onOpenChest,
}: {
  lesson: CurriculumLessonNode | null;
  unit: CurriculumUnit | null;
  onClose: () => void;
  onOpenChest: (lesson: CurriculumLessonNode) => void;
}) {
  if (!lesson || !unit) return null;
  const isChest = lesson.nodeType === 'CHEST' || lesson.lessonNum === 5;
  const isLocked = lesson.status === 'locked';
  const isCompleted = lesson.status === 'completed';

  return (
    <Dialog open={Boolean(lesson)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span
              className="rounded-xl px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white uppercase"
              style={{ backgroundColor: unit.accentColor }}
            >
              Unit {unit.unitNum} • Bài {lesson.lessonNum}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-duo-green/15 px-2 py-0.5 text-[11px] font-extrabold text-duo-green">
                <CheckCircle2 className="size-3" /> Đã hoàn thành
              </span>
            )}
          </div>
          <DialogTitle className="mt-1">{lesson.title}</DialogTitle>
          <DialogDescription>{lesson.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3 rounded-2xl border border-duo-border bg-duo-bg/75 p-4">
          {lesson.notation && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-duo-text-muted">Ký hiệu trọng tâm:</span>
              <KeycapBadge color="gold" size="sm">
                {lesson.notation}
              </KeycapBadge>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
            <span className="text-duo-text-muted">Phần thưởng hoàn thành:</span>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-duo-gold">
                <Zap className="size-3.5 fill-current" />+{lesson.xpReward} XP
              </span>
              {lesson.gemReward > 0 && (
                <span className="inline-flex items-center gap-1 text-duo-blue">
                  <Gem className="size-3.5 fill-current" />+{lesson.gemReward}
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="pt-1">
          {isLocked ? (
            <div className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-duo-border bg-duo-locked px-4 py-3 text-xs font-extrabold text-duo-text-muted">
              <Lock className="size-4" />
              Hoàn thành các bài trước để mở khóa!
            </div>
          ) : isChest ? (
            <TactileButton
              variant="gold"
              fullWidth
              size="lg"
              onClick={() => onOpenChest(lesson)}
              disabled={isCompleted}
            >
              <Gift className="size-4" />
              {isCompleted ? 'Đã nhận rương thưởng' : 'Mở rương báu ngay!'}
            </TactileButton>
          ) : (
            <TactileButton asChild variant="green" fullWidth size="lg">
              <Link href={`/lesson/${lesson.id}`} onClick={onClose}>
                {isCompleted ? 'Luyện tập lại (+XP)' : 'Bắt đầu học ngay'}
                <ArrowRight className="size-4" />
              </Link>
            </TactileButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function UnitGuideDialog({
  unit,
  onClose,
}: {
  unit: CurriculumUnit | null;
  onClose: () => void;
}) {
  if (!unit) return null;

  return (
    <Dialog open={Boolean(unit)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <BookOpen className="size-4" style={{ color: unit.accentColor }} />
            <span
              className="font-display text-xs font-extrabold uppercase"
              style={{ color: unit.accentColor }}
            >
              Sổ tay Unit {unit.unitNum} • {unit.phaseName}
            </span>
          </div>
          <DialogTitle>{unit.title}</DialogTitle>
          <DialogDescription>{unit.guide.summary || unit.description}</DialogDescription>
        </DialogHeader>

        {unit.guide.keyTips.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
              Mẹo cốt lõi cần nhớ
            </h4>
            <ul className="space-y-2">
              {unit.guide.keyTips.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-2 rounded-2xl border border-duo-border bg-duo-bg/70 p-3 text-xs font-semibold leading-relaxed text-duo-text-body"
                >
                  <Sparkles className="mt-0.5 size-3.5 shrink-0 text-duo-gold" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {unit.guide.coreFormulas.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase">
              Công thức trọng tâm
            </h4>
            <div className="space-y-2">
              {unit.guide.coreFormulas.map((f) => (
                <div
                  key={`${f.name}-${f.formula}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-duo-border bg-duo-bg/75 p-3"
                >
                  <span className="font-display text-xs font-extrabold text-white">{f.name}</span>
                  <KeycapBadge color="gold" size="sm">
                    {f.formula}
                  </KeycapBadge>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter>
          <TactileButton variant="blue" onClick={onClose} fullWidth>
            Đã hiểu, quay lại bản đồ
          </TactileButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ChestRewardDialog({
  lesson,
  isClaiming,
  onClaim,
  onClose,
}: {
  lesson: CurriculumLessonNode | null;
  isClaiming: boolean;
  onClaim: (lessonId: string) => void;
  onClose: () => void;
}) {
  if (!lesson) return null;

  return (
    <Dialog open={Boolean(lesson)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-sm text-center">
        <div className="mx-auto flex flex-col items-center gap-3 pt-2">
          <MascotAvatar variant="chest" size={110} />
          <DialogHeader className="text-center">
            <DialogTitle className="text-center text-duo-gold">Rương Báu Unit!</DialogTitle>
            <DialogDescription className="text-center">
              Bạn đã xuất sắc hoàn thành 4 bài học trong Unit này. Mở rương để nhận phần thưởng!
            </DialogDescription>
          </DialogHeader>

          <div className="flex w-full items-center justify-center gap-4 rounded-2xl border-2 border-duo-gold/35 bg-duo-gold/10 py-3">
            <span className="inline-flex items-center gap-1.5 font-display text-base font-extrabold text-duo-gold">
              <Zap className="size-4 fill-current" />+{lesson.xpReward} XP
            </span>
            <span className="inline-flex items-center gap-1.5 font-display text-base font-extrabold text-duo-blue">
              <Gem className="size-4 fill-current" />+{lesson.gemReward || 50} Đá quý
            </span>
          </div>

          <TactileButton
            variant="gold"
            size="lg"
            fullWidth
            disabled={isClaiming}
            onClick={() => onClaim(lesson.id)}
          >
            <Gift className="size-4" />
            {isClaiming ? 'Đang mở rương...' : 'Nhận thưởng ngay'}
          </TactileButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ResetProgressAlertDialog({
  open,
  onOpenChange,
  isResetting,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isResetting: boolean;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Đặt lại toàn bộ tiến độ bài học?</AlertDialogTitle>
          <AlertDialogDescription>
            Hành động này sẽ xóa trạng thái hoàn thành của tất cả bài học CFOP để bạn luyện lại từ
            Bài 1-1-1. Điểm XP và chuỗi ngày của bạn vẫn được giữ nguyên.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isResetting}>Hủy bỏ</AlertDialogCancel>
          <AlertDialogAction disabled={isResetting} onClick={onConfirm}>
            {isResetting ? 'Đang đặt lại...' : 'Xác nhận đặt lại'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
