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
  type AdminAlgorithmRecord,
  useAdminCreateAlgorithm,
  useAdminUpdateAlgorithm,
} from '@/hooks/useAdmin';
import {
  type AdminAlgorithmInput,
  type AlgorithmCategory,
  type AlgorithmDifficulty,
  CUBE_SITUATION_KEYS,
  type CubeSituationKey,
  adminAlgorithmInputSchema,
} from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';

interface AlgorithmEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  algorithm: AdminAlgorithmRecord | null;
}

const CATEGORIES: AlgorithmCategory[] = ['F2L', 'OLL', 'PLL'];
const DIFFICULTIES: AlgorithmDifficulty[] = ['Beginner', 'Intermediate', 'Advanced'];

export function AlgorithmEditorDialog({
  open,
  onOpenChange,
  algorithm,
}: AlgorithmEditorDialogProps) {
  const isEditing = Boolean(algorithm);
  const cubeRef = useRef<RubiksCube3DHandle | null>(null);

  const createMutation = useAdminCreateAlgorithm();
  const updateMutation = useAdminUpdateAlgorithm();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof adminAlgorithmInputSchema>, unknown, AdminAlgorithmInput>({
    resolver: zodResolver(adminAlgorithmInputSchema),
    defaultValues: {
      id: '',
      name: '',
      category: 'OLL',
      subcategory: '',
      movesCount: 7,
      notation: "R U R' U R U2 R'",
      triggers: "(R U R' U) (R U2 R')",
      recognition: '',
      difficulty: 'Beginner',
      cubeSituationKey: 'oll_sune',
      sortOrder: 0,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (algorithm) {
      reset({
        id: algorithm.id,
        name: algorithm.name,
        category: algorithm.category,
        subcategory: algorithm.subcategory ?? '',
        movesCount: algorithm.movesCount,
        notation: algorithm.notation,
        triggers: algorithm.triggers,
        recognition: algorithm.recognition,
        difficulty: algorithm.difficulty,
        cubeSituationKey: algorithm.cubeSituationKey ?? null,
        sortOrder: algorithm.sortOrder,
      });
    } else {
      reset({
        id: '',
        name: '',
        category: 'OLL',
        subcategory: '',
        movesCount: 7,
        notation: "R U R' U R U2 R'",
        triggers: "(R U R' U) (R U2 R')",
        recognition: '',
        difficulty: 'Beginner',
        cubeSituationKey: 'oll_sune',
        sortOrder: 0,
      });
    }
  }, [open, algorithm, reset]);

  const watchedSituationKey = watch('cubeSituationKey');
  const watchedNotation = watch('notation');

  const handlePlay = () => {
    const algo = (watchedNotation ?? '').trim();
    if (!algo) {
      toast.info('Nhập Notation để chạy thử trên khối Rubik 3D.');
      return;
    }
    const moves = cubeRef.current?.playAlgorithm(algo) ?? [];
    if (moves.length === 0) {
      toast.error('Không có bước xoay hợp lệ trong Notation.');
    }
  };

  const onSubmit = async (values: AdminAlgorithmInput) => {
    const payload: AdminAlgorithmInput = {
      ...values,
      subcategory: values.subcategory?.trim() ? values.subcategory.trim() : null,
      cubeSituationKey: values.cubeSituationKey ?? null,
    };

    if (isEditing && algorithm) {
      const { id: _ignored, ...patch } = payload;
      await updateMutation.mutateAsync({ id: algorithm.id, dto: patch });
    } else {
      await createMutation.mutateAsync(payload);
    }
    onOpenChange(false);
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Sửa thuật toán (${algorithm?.id})` : 'Thêm thuật toán CFOP mới'}
          </DialogTitle>
          <DialogDescription>
            Hỗ trợ danh mục F2L, OLL, PLL và kiểm tra trực tiếp công thức trên mô hình 3D.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="algo-id"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  ID
                </label>
                <Input id="algo-id" disabled={isEditing} placeholder="oll-27" {...register('id')} />
                {errors.id && <p className="text-xs font-bold text-duo-red">{errors.id.message}</p>}
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="algo-name"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Tên thuật toán
                </label>
                <Input id="algo-name" placeholder="OLL 27 (Sune)" {...register('name')} />
                {errors.name && (
                  <p className="text-xs font-bold text-duo-red">{errors.name.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="algo-category"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Danh mục
                </label>
                <select
                  id="algo-category"
                  {...register('category')}
                  className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="algo-difficulty"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Độ khó
                </label>
                <select
                  id="algo-difficulty"
                  {...register('difficulty')}
                  className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
                >
                  {DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="algo-moves"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Số bước
                </label>
                <Input
                  id="algo-moves"
                  type="number"
                  min={1}
                  {...register('movesCount', { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="algo-subcat"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Nhóm con (tùy chọn)
                </label>
                <Input id="algo-subcat" placeholder="Cross OLL" {...register('subcategory')} />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="algo-sort"
                  className="font-display text-[11px] font-black text-duo-text-muted uppercase"
                >
                  Thứ tự (sortOrder)
                </label>
                <Input
                  id="algo-sort"
                  type="number"
                  min={0}
                  {...register('sortOrder', { valueAsNumber: true })}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="algo-notation"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Công thức Notation
              </label>
              <Input id="algo-notation" {...register('notation')} />
              {errors.notation && (
                <p className="text-xs font-bold text-duo-red">{errors.notation.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="algo-triggers"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Triggers (nhịp tay)
              </label>
              <Input id="algo-triggers" {...register('triggers')} />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="algo-recognition"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Mẹo nhận diện (Recognition)
              </label>
              <textarea
                id="algo-recognition"
                rows={2}
                {...register('recognition')}
                className="w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 py-2.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              />
              {errors.recognition && (
                <p className="text-xs font-bold text-duo-red">{errors.recognition.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label
                htmlFor="algo-situation"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Tình huống 3D (cubeSituationKey)
              </label>
              <select
                id="algo-situation"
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

          {/* 3D Preview Column */}
          <div className="flex flex-col gap-3 rounded-3xl border-2 border-duo-border bg-duo-bg/70 p-4 lg:col-span-5">
            <p className="font-display text-xs font-black tracking-wider text-duo-green uppercase">
              Xem trước 3D Thuật toán
            </p>
            <div className="flex flex-1 items-center justify-center rounded-2xl border-2 border-duo-border bg-[#0d171c] p-3">
              <ClientCube3D
                ref={cubeRef}
                size={210}
                situation={watchedSituationKey ?? 'solved'}
                bareMode={false}
              />
            </div>
            <div className="flex items-center gap-2">
              <TactileButton type="button" variant="green" size="sm" fullWidth onClick={handlePlay}>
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
              </TactileButton>
            </div>
          </div>

          <DialogFooter className="lg:col-span-12">
            <TactileButton
              type="button"
              variant="neutral"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </TactileButton>
            <TactileButton type="submit" variant="green" size="sm" disabled={isPending}>
              {isPending ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Thêm thuật toán'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
