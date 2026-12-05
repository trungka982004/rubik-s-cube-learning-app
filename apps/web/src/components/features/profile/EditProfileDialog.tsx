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
import { type UserProfileMeResponse, useUpdateProfile } from '@/hooks/useProfile';
import { type UpdateProfileDto, updateProfileSchema } from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: UserProfileMeResponse;
}

export function EditProfileDialog({ open, onOpenChange, profile }: EditProfileDialogProps) {
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileDto>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: profile.username,
      bio: profile.bio ?? null,
      wcaId: profile.wcaId ?? null,
      avatarUrl: profile.avatarUrl ?? null,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        username: profile.username,
        bio: profile.bio ?? null,
        wcaId: profile.wcaId ?? null,
        avatarUrl: profile.avatarUrl ?? null,
      });
    }
  }, [open, profile, reset]);

  const onSubmit = (values: UpdateProfileDto) => {
    updateProfile.mutate(values, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Chỉnh sửa hồ sơ Cuber</DialogTitle>
          <DialogDescription>
            Cập nhật tên hiển thị, mã WCA chính thức, giới thiệu bản thân và ảnh đại diện của bạn.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-username"
              className="block font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted"
            >
              Tên người dùng (Username)
            </label>
            <Input
              id="profile-username"
              placeholder="vd: speedcuber_vn"
              aria-invalid={Boolean(errors.username)}
              {...register('username')}
            />
            {errors.username && (
              <p className="text-xs font-bold text-duo-red">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-wca-id"
              className="block font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted"
            >
              Mã WCA ID (Tùy chọn)
            </label>
            <Input
              id="profile-wca-id"
              placeholder="VD: 2024NGUY01"
              aria-invalid={Boolean(errors.wcaId)}
              {...register('wcaId', {
                setValueAs: (v: string) => {
                  const trimmed = typeof v === 'string' ? v.trim().toUpperCase() : '';
                  return trimmed === '' ? null : trimmed;
                },
              })}
            />
            {errors.wcaId ? (
              <p className="text-xs font-bold text-duo-red">{errors.wcaId.message}</p>
            ) : (
              <p className="text-[11px] font-semibold text-duo-text-muted">
                Định dạng chuẩn WCA: 4 chữ số + 4 chữ cái in hoa + 2 chữ số.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-bio"
              className="block font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted"
            >
              Giới thiệu ngắn (Tối đa 240 ký tự)
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              placeholder="Chia sẻ phương pháp giải (CFOP / Roux) hoặc mục tiêu Sub-15s của bạn..."
              aria-invalid={Boolean(errors.bio)}
              className="flex w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-4 py-2.5 text-sm font-bold text-white placeholder:font-semibold placeholder:text-duo-text-subtle transition-colors focus-visible:border-duo-blue focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-duo-blue/25"
              {...register('bio', {
                setValueAs: (v: string) => {
                  const trimmed = typeof v === 'string' ? v.trim() : '';
                  return trimmed === '' ? null : trimmed;
                },
              })}
            />
            {errors.bio && <p className="text-xs font-bold text-duo-red">{errors.bio.message}</p>}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profile-avatar-url"
              className="block font-display text-xs font-extrabold uppercase tracking-wider text-duo-text-muted"
            >
              Đường dẫn ảnh đại diện (URL)
            </label>
            <Input
              id="profile-avatar-url"
              type="url"
              placeholder="https://example.com/avatar.png"
              aria-invalid={Boolean(errors.avatarUrl)}
              {...register('avatarUrl', {
                setValueAs: (v: string) => {
                  const trimmed = typeof v === 'string' ? v.trim() : '';
                  return trimmed === '' ? null : trimmed;
                },
              })}
            />
            {errors.avatarUrl && (
              <p className="text-xs font-bold text-duo-red">{errors.avatarUrl.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <TactileButton
              type="button"
              variant="neutral"
              size="md"
              onClick={() => onOpenChange(false)}
              disabled={updateProfile.isPending}
            >
              Hủy bỏ
            </TactileButton>
            <TactileButton
              type="submit"
              variant="green"
              size="md"
              disabled={!isDirty || updateProfile.isPending}
            >
              {updateProfile.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
