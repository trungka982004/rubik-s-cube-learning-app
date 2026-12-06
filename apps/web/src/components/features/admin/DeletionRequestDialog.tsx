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
import { Switch } from '@/components/ui/switch';
import { type AdminUserItem, useAdminCreateDeletionRequest } from '@/hooks/useAdmin';
import {
  type AdminCreateDeletionRequestDto,
  adminCreateDeletionRequestSchema,
} from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ShieldAlert } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

interface DeletionRequestDialogProps {
  user: AdminUserItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeletionRequestDialog({ user, open, onOpenChange }: DeletionRequestDialogProps) {
  const createMutation = useAdminCreateDeletionRequest();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminCreateDeletionRequestSchema),
    defaultValues: {
      reason: '',
      banImmediately: true,
    },
  });

  useEffect(() => {
    if (open) {
      reset({ reason: '', banImmediately: true });
    }
  }, [open, reset]);

  const banImmediately = watch('banImmediately') ?? true;

  const onSubmit = async (values: AdminCreateDeletionRequestDto) => {
    if (!user) return;
    await createMutation.mutateAsync({
      userId: user.id,
      dto: values,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-duo-red">
            <Mail className="size-5" />
            Gửi yêu cầu xóa tài khoản
          </DialogTitle>
          <DialogDescription>
            Thao tác này <strong>không xóa trực tiếp</strong> trên DB mà sẽ tạo yêu cầu kèm câu lệnh
            SQL và gửi email Gmail tới người vận hành Railway để kiểm duyệt và xóa an toàn.
          </DialogDescription>
        </DialogHeader>

        {user && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="rounded-xl border-2 border-duo-border bg-duo-bg px-3.5 py-2.5 text-sm">
              <p className="font-bold text-white">{user.username}</p>
              <p className="text-xs font-semibold text-duo-text-muted">{user.email}</p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="deletion-reason"
                className="text-xs font-extrabold uppercase tracking-wider text-duo-text-muted"
              >
                Lý do yêu cầu xóa *
              </label>
              <Input
                id="deletion-reason"
                placeholder="VD: Tài khoản test trùng lặp / theo yêu cầu xóa dữ liệu của người dùng"
                {...register('reason')}
              />
              {errors.reason && (
                <p className="text-xs font-bold text-duo-red">{errors.reason.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-duo-border bg-duo-bg px-3.5 py-3">
              <div className="space-y-0.5">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <ShieldAlert className="size-3.5 text-duo-orange" />
                  Khóa tạm tài khoản ngay lập tức
                </p>
                <p className="text-[11px] font-semibold text-duo-text-muted">
                  Ngăn người dùng đăng nhập trong lúc chờ xóa khỏi PostgreSQL Railway.
                </p>
              </div>
              <Switch
                checked={banImmediately}
                onCheckedChange={(checked) => setValue('banImmediately', checked)}
              />
            </div>

            <DialogFooter>
              <TactileButton
                type="button"
                variant="neutral"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Hủy bỏ
              </TactileButton>
              <TactileButton
                type="submit"
                variant="red"
                size="sm"
                disabled={createMutation.isPending}
              >
                <Mail className="size-4" />
                {createMutation.isPending ? 'Đang gửi...' : 'Tạo yêu cầu & Gửi Gmail'}
              </TactileButton>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
