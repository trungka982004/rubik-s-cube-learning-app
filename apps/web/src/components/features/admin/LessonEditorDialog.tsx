'use client';

import type { RubiksCube3DHandle } from '@/components/cube/RubiksCube3DInner';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { ClientCube3D } from '@/components/features/lesson/ClientCube3D';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  type AdminLessonRecord,
  type AdminUnitRecord,
  useAdminCreateLesson,
  useAdminUpdateLesson,
} from '@/hooks/useAdmin';
import {
  type AdminLessonInput,
  CUBE_SITUATION_KEYS,
  type CubeSituationKey,
  type LessonNodeType,
  adminLessonInputSchema,
} from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';

interface LessonEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: AdminLessonRecord | null;
  defaultUnit: AdminUnitRecord | null;
  units: AdminUnitRecord[];
  nextGlobalOrder: number;
}

const NODE_TYPES: LessonNodeType[] = ['STANDARD', 'BONUS', 'CHEST'];

export function LessonEditorDialog({
  open,
  onOpenChange,
  lesson,
  defaultUnit,
  units,
  nextGlobalOrder,
}: LessonEditorDialogProps) {
  const isEditing = Boolean(lesson);
  const cubeRef = useRef<RubiksCube3DHandle | null>(null);
  const optionKeySeq = useRef(0);
  const [optionKeys, setOptionKeys] = useState<string[]>(['k0', 'k1', 'k2', 'k3']);

  const createMutation = useAdminCreateLesson();
  const updateMutation = useAdminUpdateLesson();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof adminLessonInputSchema>, unknown, AdminLessonInput>({
    resolver: zodResolver(adminLessonInputSchema),
    defaultValues: {
      id: '',
      unitId: defaultUnit?.id ?? '',
      sectionNum: defaultUnit?.sectionNum ?? 1,
      unitNum: defaultUnit?.unitNum ?? 1,
      lessonNum: 1,
      globalOrder: nextGlobalOrder,
      nodeType: 'STANDARD',
      title: '',
      subtitle: '',
      question: '',
      notation: '',
      options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
      correctAnswer: 0,
      explanation: '',
      xpReward: 20,
      gemReward: 0,
      cubeSituationKey: 'white_cross',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (lesson) {
      const nextOpts = lesson.options.length >= 2 ? lesson.options : ['Đáp án A', 'Đáp án B'];
      setOptionKeys(nextOpts.map(() => `opt-${++optionKeySeq.current}`));
      reset({
        id: lesson.id,
        unitId: lesson.unitId,
        sectionNum: lesson.sectionNum,
        unitNum: lesson.unitNum,
        lessonNum: lesson.lessonNum,
        globalOrder: lesson.globalOrder,
        nodeType: lesson.nodeType,
        title: lesson.title,
        subtitle: lesson.subtitle,
        question: lesson.question,
        notation: lesson.notation ?? '',
        options: nextOpts,
        correctAnswer: lesson.correctAnswer,
        explanation: lesson.explanation,
        xpReward: lesson.xpReward,
        gemReward: lesson.gemReward,
        cubeSituationKey: lesson.cubeSituationKey ?? null,
      });
    } else {
      const targetUnit = defaultUnit ?? units[0] ?? null;
      const sNum = targetUnit?.sectionNum ?? 1;
      const uNum = targetUnit?.unitNum ?? 1;
      const lNum = (targetUnit?.lessons?.length ?? 0) + 1;
      const defaultOpts = ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'];
      setOptionKeys(defaultOpts.map(() => `opt-${++optionKeySeq.current}`));
      reset({
        id: `${sNum}-${uNum}-${lNum}`,
        unitId: targetUnit?.id ?? '',
        sectionNum: sNum,
        unitNum: uNum,
        lessonNum: lNum,
        globalOrder: nextGlobalOrder,
        nodeType: 'STANDARD',
        title: '',
        subtitle: '',
        question: '',
        notation: "R U R' U'",
        options: defaultOpts,
        correctAnswer: 0,
        explanation: '',
        xpReward: 20,
        gemReward: 0,
        cubeSituationKey: 'white_cross',
      });
    }
  }, [open, lesson, defaultUnit, units, nextGlobalOrder, reset]);

  const watchedSituationKey = watch('cubeSituationKey');
  const watchedNotation = watch('notation');
  const watchedOptions = watch('options') ?? [];
  const watchedCorrectAnswer = watch('correctAnswer');

  const handlePlayNotation = () => {
    const algo = (watchedNotation ?? '').trim();
    if (!algo) {
      toast.info('Nhập công thức Notation trước khi chạy thử 3D.');
      return;
    }
    const moves = cubeRef.current?.playAlgorithm(algo) ?? [];
    if (moves.length === 0) {
      toast.error('Không nhận diện được bước xoay hợp lệ trong Notation.');
    }
  };

  const handleAddOption = () => {
    if (watchedOptions.length >= 6) return;
    setOptionKeys((prev) => [...prev, `opt-${++optionKeySeq.current}`]);
    setValue('options', [...watchedOptions, `Đáp án ${watchedOptions.length + 1}`], {
      shouldValidate: true,
    });
  };

  const handleRemoveOption = (index: number) => {
    if (watchedOptions.length <= 2) return;
    const next = watchedOptions.filter((_, idx) => idx !== index);
    setOptionKeys((prev) => prev.filter((_, idx) => idx !== index));
    setValue('options', next, { shouldValidate: true });
    if (watchedCorrectAnswer >= next.length) {
      setValue('correctAnswer', Math.max(0, next.length - 1), { shouldValidate: true });
    }
  };

  const onSubmit = async (values: AdminLessonInput) => {
    const normalized: AdminLessonInput = {
      ...values,
      notation: values.notation?.trim() ? values.notation.trim() : null,
      cubeSituationKey: values.cubeSituationKey ?? null,
    };

    if (isEditing && lesson) {
      const { id: _ignored, ...patch } = normalized;
      await updateMutation.mutateAsync({ id: lesson.id, dto: patch });
    } else {
      await createMutation.mutateAsync(normalized);
    }
    onOpenChange(false);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Chỉnh sửa bài học (${lesson?.id})` : 'Tạo bài học CFOP mới'}
          </DialogTitle>
          <DialogDescription>
            Cấu hình nội dung câu hỏi, đáp án, phần thưởng và xem trước trực tiếp trên khối Rubik
            3D.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Form Column */}
          <div className="flex flex-col gap-3.5 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label
                  htmlFor="lesson-id"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  ID bài học
                </label>
                <Input id="lesson-id" disabled={isEditing} {...register('id')} />
                {errors.id && <p className="text-xs font-bold text-duo-red">{errors.id.message}</p>}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="lesson-unit"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Unit
                </label>
                <select
                  id="lesson-unit"
                  {...register('unitId')}
                  onChange={(e) => {
                    const selected = units.find((u) => u.id === e.target.value);
                    setValue('unitId', e.target.value, { shouldValidate: true });
                    if (selected) {
                      setValue('sectionNum', selected.sectionNum);
                      setValue('unitNum', selected.unitNum);
                    }
                  }}
                  className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      S{u.sectionNum}.U{u.unitNum} — {u.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="lesson-node-type"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Loại nút (nodeType)
                </label>
                <select
                  id="lesson-node-type"
                  {...register('nodeType')}
                  className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
                >
                  {NODE_TYPES.map((nt) => (
                    <option key={nt} value={nt}>
                      {nt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <label
                  htmlFor="lesson-num"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Thứ tự bài
                </label>
                <Input
                  id="lesson-num"
                  type="number"
                  min={1}
                  {...register('lessonNum', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lesson-global-order"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Global Order
                </label>
                <Input
                  id="lesson-global-order"
                  type="number"
                  min={1}
                  {...register('globalOrder', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lesson-xp"
                  className="font-display text-[11px] font-black text-duo-gold uppercase"
                >
                  Thưởng XP
                </label>
                <Input
                  id="lesson-xp"
                  type="number"
                  min={0}
                  {...register('xpReward', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lesson-gems"
                  className="font-display text-[11px] font-black text-duo-blue uppercase"
                >
                  Thưởng Gems
                </label>
                <Input
                  id="lesson-gems"
                  type="number"
                  min={0}
                  {...register('gemReward', { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="lesson-title"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Tiêu đề bài học
                </label>
                <Input id="lesson-title" {...register('title')} />
                {errors.title && (
                  <p className="text-xs font-bold text-duo-red">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lesson-subtitle"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Phụ đề
                </label>
                <Input id="lesson-subtitle" {...register('subtitle')} />
                {errors.subtitle && (
                  <p className="text-xs font-bold text-duo-red">{errors.subtitle.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="lesson-notation"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Công thức Notation (tùy chọn)
                </label>
                <Input id="lesson-notation" placeholder="R U R' U'" {...register('notation')} />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="lesson-situation"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Tình huống 3D (cubeSituationKey)
                </label>
                <select
                  id="lesson-situation"
                  value={watchedSituationKey ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setValue('cubeSituationKey', val ? (val as CubeSituationKey) : null, {
                      shouldValidate: true,
                    });
                  }}
                  className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
                >
                  <option value="">-- Không chọn --</option>
                  {CUBE_SITUATION_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="lesson-question"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Câu hỏi trắc nghiệm
              </label>
              <textarea
                id="lesson-question"
                rows={2}
                {...register('question')}
                className="w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 py-2.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              />
              {errors.question && (
                <p className="text-xs font-bold text-duo-red">{errors.question.message}</p>
              )}
            </div>

            {/* Dynamic Options */}
            <div className="space-y-2 rounded-2xl border-2 border-duo-border bg-duo-bg/50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[11px] font-black text-duo-text-muted uppercase">
                  Các phương án trả lời (chọn đáp án đúng)
                </span>
                <TactileButton
                  type="button"
                  variant="neutral"
                  size="sm"
                  disabled={watchedOptions.length >= 6}
                  onClick={handleAddOption}
                >
                  <Plus className="size-3.5" />
                  Thêm đáp án
                </TactileButton>
              </div>

              <div className="flex flex-col gap-2">
                {watchedOptions.map((opt, idx) => (
                  <div
                    key={optionKeys[idx] ?? `fallback-${opt}`}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="radio"
                      name="correctAnswerRadio"
                      checked={watchedCorrectAnswer === idx}
                      onChange={() => setValue('correctAnswer', idx, { shouldValidate: true })}
                      aria-label={`Chọn phương án ${idx + 1} là đáp án đúng`}
                      className="size-4 accent-duo-green"
                    />
                    <Input
                      value={opt}
                      onChange={(e) => {
                        const next = [...watchedOptions];
                        next[idx] = e.target.value;
                        setValue('options', next, { shouldValidate: true });
                      }}
                      className="h-10"
                    />
                    <button
                      type="button"
                      disabled={watchedOptions.length <= 2}
                      onClick={() => handleRemoveOption(idx)}
                      aria-label={`Xóa phương án ${idx + 1}`}
                      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-duo-border bg-duo-card text-duo-text-muted hover:border-duo-red/50 hover:text-duo-red disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
              {errors.correctAnswer && (
                <p className="text-xs font-bold text-duo-red">{errors.correctAnswer.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="lesson-explanation"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Giải thích đáp án
              </label>
              <textarea
                id="lesson-explanation"
                rows={2}
                {...register('explanation')}
                className="w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 py-2.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              />
              {errors.explanation && (
                <p className="text-xs font-bold text-duo-red">{errors.explanation.message}</p>
              )}
            </div>
          </div>

          {/* Right Live 3D Cube Preview Column */}
          <div className="flex flex-col gap-3 rounded-3xl border-2 border-duo-border bg-duo-bg/70 p-4 lg:col-span-5">
            <div>
              <p className="font-display text-xs font-black tracking-wider text-duo-green uppercase">
                Xem trước Rubik 3D trực tiếp
              </p>
              <p className="text-xs font-semibold text-duo-text-muted">
                Tình huống:{' '}
                <span className="font-bold text-white">{watchedSituationKey ?? 'solved'}</span>
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-duo-border bg-[#0d171c] p-3">
              <ClientCube3D
                ref={cubeRef}
                size={220}
                situation={watchedSituationKey ?? 'solved'}
                bareMode={false}
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="rounded-xl border border-duo-border bg-duo-card px-3 py-2 font-mono text-xs font-bold text-duo-blue">
                {watchedNotation?.trim() || 'Chưa nhập công thức Notation'}
              </div>
              <div className="flex items-center gap-2">
                <TactileButton
                  type="button"
                  variant="green"
                  size="sm"
                  fullWidth
                  onClick={handlePlayNotation}
                >
                  <Play className="size-3.5" />
                  Chạy thử Notation
                </TactileButton>
                <TactileButton
                  type="button"
                  variant="neutral"
                  size="sm"
                  onClick={() => cubeRef.current?.reset()}
                >
                  <RotateCcw className="size-3.5" />
                  Reset
                </TactileButton>
              </div>
            </div>
          </div>

          <DialogFooter className="lg:col-span-12">
            <TactileButton
              type="button"
              variant="neutral"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Hủy bỏ
            </TactileButton>
            <TactileButton type="submit" variant="green" size="sm" disabled={isPending}>
              {isPending ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Tạo bài học'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
