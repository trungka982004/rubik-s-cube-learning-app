'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { LessonEditorDialog } from '@/components/features/admin/LessonEditorDialog';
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
  type AdminLessonRecord,
  type AdminUnitRecord,
  useAdminDeleteLesson,
  useAdminDeleteUnit,
  useAdminLessons,
  useAdminSections,
  useAdminUnits,
} from '@/hooks/useAdmin';
import { cn } from '@/lib/utils';
import type { LessonNodeType } from '@cubilingo/shared';
import { Box, Gem, Layers, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const NODE_BADGE_STYLES: Record<LessonNodeType, string> = {
  STANDARD: 'border-duo-blue/40 bg-duo-blue/15 text-duo-blue',
  BONUS: 'border-duo-purple/40 bg-duo-purple/15 text-duo-purple',
  CHEST: 'border-duo-gold/40 bg-duo-gold/15 text-duo-gold',
};

export default function AdminCurriculumPage() {
  const sectionsQuery = useAdminSections();
  const unitsQuery = useAdminUnits();
  const lessonsQuery = useAdminLessons();

  const deleteLessonMutation = useAdminDeleteLesson();
  const deleteUnitMutation = useAdminDeleteUnit();

  const sections = sectionsQuery.data ?? [];
  const units = unitsQuery.data ?? [];
  const lessons = lessonsQuery.data ?? [];

  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<AdminLessonRecord | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'LESSON'; id: string; title: string }
    | { type: 'UNIT'; id: string; title: string }
    | null
  >(null);

  useEffect(() => {
    const first = sections[0];
    if (!selectedSectionId && first) {
      setSelectedSectionId(first.id);
    }
  }, [sections, selectedSectionId]);

  const sectionUnits = useMemo(() => {
    if (!selectedSectionId) return units;
    return units
      .filter((u) => u.sectionId === selectedSectionId)
      .sort((a, b) => a.unitNum - b.unitNum);
  }, [units, selectedSectionId]);

  useEffect(() => {
    const firstUnit = sectionUnits[0];
    if (firstUnit && !sectionUnits.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(firstUnit.id);
    }
  }, [sectionUnits, selectedUnitId]);

  const activeUnit: AdminUnitRecord | null = useMemo(
    () => units.find((u) => u.id === selectedUnitId) ?? null,
    [units, selectedUnitId]
  );

  const unitLessons = useMemo(() => {
    if (!selectedUnitId) return [];
    return lessons
      .filter((l) => l.unitId === selectedUnitId)
      .sort((a, b) => a.lessonNum - b.lessonNum);
  }, [lessons, selectedUnitId]);

  const nextGlobalOrder = useMemo(() => {
    if (lessons.length === 0) return 1;
    return Math.max(...lessons.map((l) => l.globalOrder)) + 1;
  }, [lessons]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    if (target.type === 'LESSON') {
      await deleteLessonMutation.mutateAsync(target.id);
    } else {
      await deleteUnitMutation.mutateAsync(target.id);
    }
  };

  const isLoading = sectionsQuery.isLoading || unitsQuery.isLoading || lessonsQuery.isLoading;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Summary Bar */}
      <TactileCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-black text-white">
            Trình duyệt Giáo trình CFOP
          </h2>
          <p className="text-xs font-semibold text-duo-text-muted">
            {sections.length} Phần (Sections) • {units.length} Chương (Units) • {lessons.length} Bài
            học (Lessons)
          </p>
        </div>
        <TactileButton
          variant="green"
          size="sm"
          disabled={units.length === 0}
          onClick={() => {
            setEditingLesson(null);
            setLessonModalOpen(true);
          }}
        >
          <Plus className="size-4" />
          Thêm bài học mới
        </TactileButton>
      </TactileCard>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <TactileCard className="h-96 animate-pulse lg:col-span-3" />
          <TactileCard className="h-96 animate-pulse lg:col-span-4" />
          <TactileCard className="h-96 animate-pulse lg:col-span-5" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Column 1: Sections */}
          <TactileCard className="p-4 lg:col-span-3">
            <h3 className="mb-3 flex items-center gap-2 font-display text-xs font-black tracking-wider text-duo-text-muted uppercase">
              <Layers className="size-4 text-duo-blue" />
              Sections ({sections.length})
            </h3>
            <div className="flex flex-col gap-2">
              {sections
                .slice()
                .sort((a, b) => a.sectionNum - b.sectionNum)
                .map((sec) => {
                  const active = sec.id === selectedSectionId;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={cn(
                        'flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-3 text-left transition-all',
                        active
                          ? 'border-duo-blue/60 bg-duo-blue/12 shadow-[0_3px_0_#1899d6]'
                          : 'border-duo-border bg-duo-bg/50 hover:border-duo-card-light-border'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-md px-1.5 py-0.5 font-display text-[10px] font-black text-white"
                          style={{ backgroundColor: sec.accentColor || '#1CB0F6' }}
                        >
                          S{sec.sectionNum} • {sec.phaseCode}
                        </span>
                        <span className="text-[11px] font-bold text-duo-text-muted">
                          {units.filter((u) => u.sectionId === sec.id).length} units
                        </span>
                      </div>
                      <p className="font-display text-sm font-extrabold text-white">{sec.title}</p>
                    </button>
                  );
                })}
            </div>
          </TactileCard>

          {/* Column 2: Units */}
          <TactileCard className="p-4 lg:col-span-4">
            <h3 className="mb-3 font-display text-xs font-black tracking-wider text-duo-text-muted uppercase">
              Units ({sectionUnits.length})
            </h3>
            <div className="flex flex-col gap-2">
              {sectionUnits.length === 0 ? (
                <p className="text-xs font-semibold text-duo-text-muted">
                  Chưa có chương nào trong phần này.
                </p>
              ) : (
                sectionUnits.map((unit) => {
                  const active = unit.id === selectedUnitId;
                  const count = lessons.filter((l) => l.unitId === unit.id).length;
                  return (
                    <div
                      key={unit.id}
                      className={cn(
                        'flex items-start justify-between gap-2 rounded-2xl border-2 p-3 transition-all',
                        active
                          ? 'border-duo-green/60 bg-duo-green/10 shadow-[0_3px_0_#3f9400]'
                          : 'border-duo-border bg-duo-bg/50 hover:border-duo-card-light-border'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedUnitId(unit.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-display text-[11px] font-black text-duo-green">
                            Unit {unit.unitNum}
                          </span>
                          <span className="text-[11px] font-bold text-duo-text-muted">
                            ({count} bài)
                          </span>
                        </div>
                        <p className="mt-0.5 font-display text-sm font-extrabold text-white">
                          {unit.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-duo-text-muted">
                          {unit.description}
                        </p>
                      </button>

                      <button
                        type="button"
                        aria-label={`Xóa Unit ${unit.title}`}
                        onClick={() =>
                          setDeleteTarget({ type: 'UNIT', id: unit.id, title: unit.title })
                        }
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-card text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </TactileCard>

          {/* Column 3: Lessons */}
          <TactileCard className="p-4 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-xs font-black tracking-wider text-duo-text-muted uppercase">
                Bài học ({unitLessons.length})
              </h3>
              {activeUnit && (
                <TactileButton
                  variant="blue"
                  size="sm"
                  onClick={() => {
                    setEditingLesson(null);
                    setLessonModalOpen(true);
                  }}
                >
                  <Plus className="size-3.5" />
                  Thêm vào Unit {activeUnit.unitNum}
                </TactileButton>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {unitLessons.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-duo-border p-6 text-center text-xs font-semibold text-duo-text-muted">
                  Chưa có bài học nào trong chương này.
                </div>
              ) : (
                unitLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border-2 border-duo-border bg-duo-bg/60 p-3.5 transition-colors hover:border-duo-card-light-border"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-black text-duo-text-muted">
                          #{lesson.id}
                        </span>
                        <span
                          className={cn(
                            'rounded-md border px-1.5 py-0.5 font-display text-[10px] font-black',
                            NODE_BADGE_STYLES[lesson.nodeType]
                          )}
                        >
                          {lesson.nodeType}
                        </span>
                        {lesson.cubeSituationKey && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-duo-green/35 bg-duo-green/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-duo-green">
                            <Box className="size-3" />
                            {lesson.cubeSituationKey}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 font-display text-sm font-extrabold text-white">
                        {lesson.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-duo-text-muted">
                        {lesson.subtitle}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-bold">
                        <span className="inline-flex items-center gap-1 text-duo-gold">
                          <Sparkles className="size-3" />+{lesson.xpReward} XP
                        </span>
                        <span className="inline-flex items-center gap-1 text-duo-blue">
                          <Gem className="size-3" />+{lesson.gemReward} Gems
                        </span>
                        {lesson.notation && (
                          <span className="rounded-md bg-duo-card px-2 py-0.5 font-mono text-[11px] text-duo-text">
                            {lesson.notation}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Sửa bài học ${lesson.title}`}
                        onClick={() => {
                          setEditingLesson(lesson);
                          setLessonModalOpen(true);
                        }}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-card text-duo-text-muted hover:border-duo-blue/50 hover:text-duo-blue"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Xóa bài học ${lesson.title}`}
                        onClick={() =>
                          setDeleteTarget({ type: 'LESSON', id: lesson.id, title: lesson.title })
                        }
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border border-duo-border bg-duo-card text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TactileCard>
        </div>
      )}

      {/* Lesson Create/Edit Dialog with Live 3D Cube Preview */}
      <LessonEditorDialog
        open={lessonModalOpen}
        onOpenChange={setLessonModalOpen}
        lesson={editingLesson}
        defaultUnit={activeUnit}
        units={units}
        nextGlobalOrder={nextGlobalOrder}
      />

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Xác nhận xóa {deleteTarget?.type === 'UNIT' ? 'chương học' : 'bài học'}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Bạn sắp xóa vĩnh viễn{' '}
              <span className="font-bold text-white">{deleteTarget?.title}</span> (
              {deleteTarget?.id}
              ). Thao tác này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleConfirmDelete()}>
              Xác nhận xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
