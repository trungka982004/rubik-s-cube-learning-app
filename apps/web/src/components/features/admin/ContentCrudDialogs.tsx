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
import {
  type AdminAchievementRecord,
  type AdminDailyQuestRecord,
  type AdminShopItemRecord,
  useAdminCreateAchievement,
  useAdminCreateDailyQuest,
  useAdminCreateShopItem,
  useAdminUpdateAchievement,
  useAdminUpdateDailyQuest,
  useAdminUpdateShopItem,
} from '@/hooks/useAdmin';
import {
  type AdminAchievementInput,
  type AdminDailyQuestInput,
  type AdminShopItemInput,
  type ShopItemType,
  adminAchievementInputSchema,
  adminDailyQuestInputSchema,
  adminShopItemInputSchema,
} from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

const SHOP_ITEM_TYPES: ShopItemType[] = [
  'STREAK_FREEZE',
  'DOUBLE_XP_BOOST',
  'HEART_REFILL',
  'CUBE_SKIN',
];

// ─── Shop Item Dialog ────────────────────────────────────────────────

export function ShopItemDialog({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: AdminShopItemRecord | null;
}) {
  const isEditing = Boolean(item);
  const createMutation = useAdminCreateShopItem();
  const updateMutation = useAdminUpdateShopItem();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof adminShopItemInputSchema>, unknown, AdminShopItemInput>({
    resolver: zodResolver(adminShopItemInputSchema),
    defaultValues: {
      id: '',
      name: '',
      description: '',
      icon: '🧊',
      priceGems: 100,
      itemType: 'STREAK_FREEZE',
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (item) {
      reset(item);
    } else {
      reset({
        id: '',
        name: '',
        description: '',
        icon: '🧊',
        priceGems: 100,
        itemType: 'STREAK_FREEZE',
        isActive: true,
      });
    }
  }, [open, item, reset]);

  const isActive = watch('isActive') ?? true;

  const onSubmit = async (values: AdminShopItemInput) => {
    if (isEditing && item) {
      const { id: _ignored, ...patch } = values;
      await updateMutation.mutateAsync({ id: item.id, dto: patch });
    } else {
      await createMutation.mutateAsync(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Sửa vật phẩm (${item?.id})` : 'Thêm vật phẩm Cửa hàng Gems'}
          </DialogTitle>
          <DialogDescription>
            Cấu hình tên, giá Gems, loại vật phẩm và trạng thái mở bán.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="shop-id"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                ID vật phẩm
              </label>
              <Input
                id="shop-id"
                disabled={isEditing}
                placeholder="streak-freeze"
                {...register('id')}
              />
              {errors.id && <p className="text-xs font-bold text-duo-red">{errors.id.message}</p>}
            </div>
            <div className="space-y-1">
              <label
                htmlFor="shop-icon"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Biểu tượng (Icon/Emoji)
              </label>
              <Input id="shop-icon" placeholder="🧊" {...register('icon')} />
              {errors.icon && (
                <p className="text-xs font-bold text-duo-red">{errors.icon.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="shop-name"
              className="font-display text-[11px] font-black text-duo-text-muted uppercase"
            >
              Tên vật phẩm
            </label>
            <Input id="shop-name" {...register('name')} />
            {errors.name && <p className="text-xs font-bold text-duo-red">{errors.name.message}</p>}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="shop-desc"
              className="font-display text-[11px] font-black text-duo-text-muted uppercase"
            >
              Mô tả
            </label>
            <Input id="shop-desc" {...register('description')} />
            {errors.description && (
              <p className="text-xs font-bold text-duo-red">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="shop-price"
                className="font-display text-[11px] font-black text-duo-blue uppercase"
              >
                Giá (Gems)
              </label>
              <Input
                id="shop-price"
                type="number"
                min={0}
                {...register('priceGems', { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="shop-type"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Loại vật phẩm (itemType)
              </label>
              <select
                id="shop-type"
                {...register('itemType')}
                className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3 text-sm font-bold text-white outline-none focus:border-duo-blue"
              >
                {SHOP_ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border-2 border-duo-border bg-duo-bg/50 px-4 py-3">
            <span className="font-display text-xs font-extrabold text-white">
              Đang mở bán trong Cửa hàng
            </span>
            <Switch
              checked={isActive}
              onCheckedChange={(checked) => setValue('isActive', checked, { shouldValidate: true })}
            />
          </div>

          <DialogFooter>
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
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {isEditing ? 'Lưu thay đổi' : 'Thêm vật phẩm'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Achievement Dialog ──────────────────────────────────────────────

export function AchievementDialog({
  open,
  onOpenChange,
  achievement,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  achievement: AdminAchievementRecord | null;
}) {
  const isEditing = Boolean(achievement);
  const createMutation = useAdminCreateAchievement();
  const updateMutation = useAdminUpdateAchievement();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof adminAchievementInputSchema>, unknown, AdminAchievementInput>({
    resolver: zodResolver(adminAchievementInputSchema),
    defaultValues: {
      id: '',
      title: '',
      description: '',
      icon: '🏆',
      color: '#58CC02',
      conditionKey: 'LESSONS_COMPLETED',
      targetValue: 10,
      xpReward: 50,
      gemReward: 20,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (achievement) {
      reset(achievement);
    } else {
      reset({
        id: '',
        title: '',
        description: '',
        icon: '🏆',
        color: '#58CC02',
        conditionKey: 'LESSONS_COMPLETED',
        targetValue: 10,
        xpReward: 50,
        gemReward: 20,
      });
    }
  }, [open, achievement, reset]);

  const onSubmit = async (values: AdminAchievementInput) => {
    if (isEditing && achievement) {
      const { id: _ignored, ...patch } = values;
      await updateMutation.mutateAsync({ id: achievement.id, dto: patch });
    } else {
      await createMutation.mutateAsync(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Sửa huy hiệu (${achievement?.id})` : 'Tạo huy hiệu mới'}
          </DialogTitle>
          <DialogDescription>
            Cấu hình điều kiện đạt huy hiệu và phần thưởng XP / Gems.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="ach-id"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                ID
              </label>
              <Input id="ach-id" disabled={isEditing} {...register('id')} />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ach-icon"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Icon
              </label>
              <Input id="ach-icon" {...register('icon')} />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ach-color"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Màu Hex
              </label>
              <Input id="ach-color" placeholder="#58CC02" {...register('color')} />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="ach-title"
              className="font-display text-[11px] font-black text-duo-text-muted uppercase"
            >
              Tên huy hiệu
            </label>
            <Input id="ach-title" {...register('title')} />
            {errors.title && (
              <p className="text-xs font-bold text-duo-red">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="ach-desc"
              className="font-display text-[11px] font-black text-duo-text-muted uppercase"
            >
              Mô tả
            </label>
            <Input id="ach-desc" {...register('description')} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="ach-cond"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Condition Key
              </label>
              <Input id="ach-cond" {...register('conditionKey')} />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ach-target"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Mục tiêu (targetValue)
              </label>
              <Input
                id="ach-target"
                type="number"
                min={1}
                {...register('targetValue', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="ach-xp"
                className="font-display text-[11px] font-black text-duo-gold uppercase"
              >
                Thưởng XP
              </label>
              <Input
                id="ach-xp"
                type="number"
                min={0}
                {...register('xpReward', { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="ach-gems"
                className="font-display text-[11px] font-black text-duo-blue uppercase"
              >
                Thưởng Gems
              </label>
              <Input
                id="ach-gems"
                type="number"
                min={0}
                {...register('gemReward', { valueAsNumber: true })}
              />
            </div>
          </div>

          <DialogFooter>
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
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {isEditing ? 'Lưu thay đổi' : 'Tạo huy hiệu'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Daily Quest Dialog ──────────────────────────────────────────────

export function DailyQuestDialog({
  open,
  onOpenChange,
  quest,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quest: AdminDailyQuestRecord | null;
}) {
  const isEditing = Boolean(quest);
  const createMutation = useAdminCreateDailyQuest();
  const updateMutation = useAdminUpdateDailyQuest();

  const today = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminDailyQuestInput>({
    resolver: zodResolver(adminDailyQuestInputSchema),
    defaultValues: {
      date: today,
      code: 'COMPLETE_LESSONS',
      title: 'Hoàn thành 3 bài học CFOP hôm nay',
      targetValue: 3,
      xpReward: 30,
      gemReward: 15,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (quest) {
      reset({
        date: quest.date.slice(0, 10),
        code: quest.code,
        title: quest.title,
        targetValue: quest.targetValue,
        xpReward: quest.xpReward,
        gemReward: quest.gemReward,
      });
    } else {
      reset({
        date: today,
        code: 'COMPLETE_LESSONS',
        title: 'Hoàn thành 3 bài học CFOP hôm nay',
        targetValue: 3,
        xpReward: 30,
        gemReward: 15,
      });
    }
  }, [open, quest, today, reset]);

  const onSubmit = async (values: AdminDailyQuestInput) => {
    if (isEditing && quest) {
      await updateMutation.mutateAsync({ id: quest.id, dto: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Chỉnh sửa nhiệm vụ ngày' : 'Tạo nhiệm vụ ngày mới'}
          </DialogTitle>
          <DialogDescription>
            Thiết lập nhiệm vụ ngày theo ngày YYYY-MM-DD và phần thưởng.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="quest-date"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Ngày (YYYY-MM-DD)
              </label>
              <Input id="quest-date" type="date" {...register('date')} />
              {errors.date && (
                <p className="text-xs font-bold text-duo-red">{errors.date.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <label
                htmlFor="quest-code"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Mã nhiệm vụ (code)
              </label>
              <Input id="quest-code" {...register('code')} />
              {errors.code && (
                <p className="text-xs font-bold text-duo-red">{errors.code.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="quest-title"
              className="font-display text-[11px] font-black text-duo-text-muted uppercase"
            >
              Tiêu đề nhiệm vụ
            </label>
            <Input id="quest-title" {...register('title')} />
            {errors.title && (
              <p className="text-xs font-bold text-duo-red">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="quest-target"
                className="font-display text-[11px] font-black text-duo-text-muted uppercase"
              >
                Mục tiêu
              </label>
              <Input
                id="quest-target"
                type="number"
                min={1}
                {...register('targetValue', { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="quest-xp"
                className="font-display text-[11px] font-black text-duo-gold uppercase"
              >
                XP
              </label>
              <Input
                id="quest-xp"
                type="number"
                min={0}
                {...register('xpReward', { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="quest-gems"
                className="font-display text-[11px] font-black text-duo-blue uppercase"
              >
                Gems
              </label>
              <Input
                id="quest-gems"
                type="number"
                min={0}
                {...register('gemReward', { valueAsNumber: true })}
              />
            </div>
          </div>

          <DialogFooter>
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
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {isEditing ? 'Lưu thay đổi' : 'Tạo nhiệm vụ'}
            </TactileButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
