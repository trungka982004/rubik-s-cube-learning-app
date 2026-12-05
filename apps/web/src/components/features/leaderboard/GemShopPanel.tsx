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
import {
  type ShopItem,
  type ShopItemsResponse,
  usePurchaseShopItem,
} from '@/hooks/useGamification';
import type { ShopItemSlug } from '@cubilingo/shared';
import { Check, Gem, Heart, Shield, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';

interface GemShopPanelProps {
  data: ShopItemsResponse | undefined;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const VALID_SLUGS = new Set<ShopItemSlug>(['freeze', 'double_xp', 'hearts', 'skin_cyber']);

function getItemAccent(itemType: ShopItem['itemType']) {
  switch (itemType) {
    case 'STREAK_FREEZE':
      return {
        border: 'border-duo-blue/40',
        bg: 'bg-duo-blue/15',
        badge: 'text-duo-blue',
        Icon: Shield,
      };
    case 'DOUBLE_XP_BOOST':
      return {
        border: 'border-duo-gold/40',
        bg: 'bg-duo-gold/15',
        badge: 'text-duo-gold',
        Icon: Zap,
      };
    case 'HEART_REFILL':
      return {
        border: 'border-duo-red/40',
        bg: 'bg-duo-red/15',
        badge: 'text-duo-red',
        Icon: Heart,
      };
    case 'CUBE_SKIN':
      return {
        border: 'border-duo-purple/40',
        bg: 'bg-duo-purple/15',
        badge: 'text-duo-purple-light',
        Icon: Sparkles,
      };
  }
}

export function GemShopPanel({ data, isLoading, isAuthenticated }: GemShopPanelProps) {
  const purchaseMutation = usePurchaseShopItem();
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);

  if (!isAuthenticated) {
    return (
      <TactileCard className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl border-2 border-duo-blue/40 bg-duo-blue/15">
          <Gem className="size-8 text-duo-blue" />
        </div>
        <h3 className="font-display text-lg font-extrabold text-white">
          Đăng nhập để mở khóa Cửa Hàng Đá Quý
        </h3>
        <p className="max-w-md text-sm font-semibold text-duo-text-muted">
          Tích lũy Đá Quý qua bài học, nhiệm vụ ngày và bảng xếp hạng tuần để mua Đóng Băng Chuỗi,
          X2 Kinh Nghiệm, Hồi Tim và Skin Rubik 3D.
        </p>
      </TactileCard>
    );
  }

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {['s1', 's2', 's3', 's4'].map((key) => (
          <div
            key={key}
            className="h-52 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card"
          />
        ))}
      </div>
    );
  }

  const items = data?.items ?? [];
  const gems = data?.gems ?? 0;
  const hearts = data?.hearts ?? 5;

  const isDoubleXpActive =
    Boolean(data?.doubleXpUntil) && new Date(data?.doubleXpUntil ?? 0).getTime() > Date.now();

  const handleConfirmPurchase = () => {
    if (!selectedItem || !VALID_SLUGS.has(selectedItem.id as ShopItemSlug)) return;
    purchaseMutation.mutate(
      {
        itemSlug: selectedItem.id as ShopItemSlug,
        quantity: 1,
      },
      {
        onSettled: () => setSelectedItem(null),
      }
    );
  };

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((item) => {
          const accent = getItemAccent(item.itemType);
          const alreadyOwnedSkin = item.itemType === 'CUBE_SKIN' && item.ownedQuantity > 0;
          const heartsAlreadyFull = item.itemType === 'HEART_REFILL' && hearts >= 5;
          const notEnoughGems = gems < item.priceGems;
          const isDisabled =
            alreadyOwnedSkin || heartsAlreadyFull || notEnoughGems || purchaseMutation.isPending;

          let buttonLabel = `MUA NGAY (${item.priceGems.toLocaleString('vi-VN')} 💎)`;
          if (alreadyOwnedSkin) {
            buttonLabel = item.equipped ? 'ĐANG TRANG BỊ' : 'ĐÃ SỞ HỮU';
          } else if (heartsAlreadyFull) {
            buttonLabel = 'ĐÃ ĐẦY 5/5 TIM';
          } else if (notEnoughGems) {
            buttonLabel = `THIẾU ${(item.priceGems - gems).toLocaleString('vi-VN')} 💎`;
          }

          return (
            <TactileCard
              key={item.id}
              className="flex flex-col justify-between gap-4 transition-colors hover:border-duo-card-light-border"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex size-14 items-center justify-center rounded-2xl border-2 text-3xl ${accent.border} ${accent.bg}`}
                  >
                    <span aria-hidden="true">{item.icon}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-duo-blue/50 bg-duo-blue/15 px-3 py-1 font-display text-xs font-extrabold text-duo-blue tabular-nums">
                      <Gem className="size-3.5 fill-current" />
                      {item.priceGems.toLocaleString('vi-VN')}
                    </span>
                    {item.itemType === 'STREAK_FREEZE' && item.ownedQuantity > 0 && (
                      <span className="rounded-lg bg-duo-card-light px-2 py-0.5 text-[11px] font-extrabold text-duo-text-muted">
                        Đang có: {item.ownedQuantity}
                      </span>
                    )}
                    {item.itemType === 'DOUBLE_XP_BOOST' && isDoubleXpActive && (
                      <span className="rounded-lg bg-duo-gold/20 px-2 py-0.5 text-[11px] font-extrabold text-duo-gold">
                        ⚡ Đang kích hoạt X2
                      </span>
                    )}
                    {alreadyOwnedSkin && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-duo-green/20 px-2 py-0.5 text-[11px] font-extrabold text-duo-green">
                        <Check className="size-3" /> Đã mở khóa
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-extrabold text-white">{item.name}</h3>
                  <p className="mt-1 text-sm leading-relaxed font-semibold text-duo-text-muted">
                    {item.description}
                  </p>
                </div>
              </div>

              <TactileButton
                variant={alreadyOwnedSkin ? 'neutral' : notEnoughGems ? 'neutral' : 'green'}
                size="md"
                fullWidth
                disabled={isDisabled}
                onClick={() => setSelectedItem(item)}
              >
                {buttonLabel}
              </TactileButton>
            </TactileCard>
          );
        })}
      </div>

      <AlertDialog
        open={Boolean(selectedItem)}
        onOpenChange={(open) => !open && setSelectedItem(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận mua vật phẩm {selectedItem?.icon}</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn muốn đổi{' '}
              <span className="font-extrabold text-duo-blue">
                {selectedItem?.priceGems.toLocaleString('vi-VN')} Đá Quý
              </span>{' '}
              để mua <span className="font-extrabold text-white">{selectedItem?.name}</span>? Số dư
              sau giao dịch sẽ là{' '}
              <span className="font-extrabold text-white">
                {Math.max(0, gems - (selectedItem?.priceGems ?? 0)).toLocaleString('vi-VN')} Đá Quý
              </span>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={purchaseMutation.isPending}>Hủy bỏ</AlertDialogCancel>
            <AlertDialogAction
              className="tactile-shadow-green bg-duo-green focus-visible:outline-duo-green"
              disabled={purchaseMutation.isPending}
              onClick={handleConfirmPurchase}
            >
              {purchaseMutation.isPending ? 'Đang xử lý...' : 'Xác nhận mua'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
