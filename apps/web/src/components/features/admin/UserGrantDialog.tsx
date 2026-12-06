'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { type AdminUserItem, useAdminGrantUserResources } from '@/hooks/useAdmin';
import { type AdminGrantUserResourcesDto, adminGrantUserResourcesSchema } from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Gem, Heart, Sparkles } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

interface UserGrantDialogProps {
  user: AdminUserItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UserGrantDialog({ user, open, onOpenChange }: UserGrantDialogProps) {
  const grantMutation = useAdminGrantUserResources();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof adminGrantUserResourcesSchema>, unknown, AdminGrantUserResourcesDto>({
    resolver: zodResolver(adminGrantUserResourcesSchema),
    defaultValues: {
      xpDelta: 0,
      gemsDelta: 0,
      heartsDelta: 0,
      reason: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        xpDelta: 0,
        gemsDelta: 0,
        heartsDelta: 0,
        reason: '',
      });
    }
  }, [open, reset]);

  const onSubmit = async (values: AdminGrantUserResourcesDto) => {
    if (!user) return;
    await grantMutation.mutateAsync({ id: user.id, dto: values });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Cộng / Trừ Tài Nguyên</DialogTitle>
          <DialogDescription>
            Điều chỉnh XP, Gems hoặc Tim cho{' '}
            <span className="font-bold text-white">{user?.username}</span> ({user?.email}). Nhập số
            âm để trừ.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="grant-xp"
                className="flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-duo-gold uppercase"
              >
                <Sparkles className="size-3.5" />
                XP Delta
              </label>
              <Input
                id="grant-xp"
                type="number"
                step={10}
                {...register('xpDelta', { valueAsNumber: true })}
                aria-invalid={Boolean(errors.xpDelta)}
              />
              {errors.xpDelta && (
                <p className="text-xs font-bold text-duo-red">{errors.xpDelta.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="grant-gems"
                className="flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-duo-blue uppercase"
              >
                <Gem className="size-3.5" />
                Gems Delta
              </label>
              <Input
                id="grant-gems"
                type="number"
                step={5}
                {...register('gemsDelta', { valueAsNumber: true })}
                aria-invalid={Boolean(errors.gemsDelta)}
              />
              {errors.gemsDelta && (
                <p className="text-xs font-bold text-duo-red">{errors.gemsDelta.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="grant-hearts"
                className="flex items-center gap-1.5 font-display text-xs font-extrabold tracking-wider text-duo-red uppercase"
              >
                <Heart className="size-3.5" />
                Tim (-5..5)
              </label>
              <Input
                id="grant-hearts"
                type="number"
                min={-5}
                max={5}
                {...register('heartsDelta', { valueAsNumber: true })}
                aria-invalid={Boolean(errors.heartsDelta)}
              />
              {errors.heartsDelta && (
                <p className="text-xs font-bold text-duo-red">{errors.heartsDelta.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="grant-reason"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Lý do điều chỉnh (Bắt buộc — lưu nhật ký XpTransaction)
            </label>
            <Input
              id="grant-reason"
              placeholder="Ví dụ: Thưởng sự kiện giải đấu CFOP tuần 12"
              {...register('reason')}
              aria-invalid={Boolean(errors.reason)}
            />
            {errors.reason && (
              <p className="text-xs font-bold text-duo-red">{errors.reason.message}</p>
            )}
          </div>

          <DialogFooter className="mt-2">
            <TactileButton
              type="button"
              variant="neutral"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </TactileButton>
            <TactileButton
              type="submit"
              variant="green"
              size="sm"
              disabled={grantMutation.isPending}
            >
              {grantMutation.isPending ? 'Đang lưu...' : 'Xác nhận cộng/trừ'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
