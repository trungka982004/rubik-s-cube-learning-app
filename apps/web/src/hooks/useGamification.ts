'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { ApiError, api } from '@/lib/api';
import { audioService } from '@/lib/audio';
import type { ShopPurchaseDto } from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const GAMIFICATION_KEYS = {
  all: ['gamification'] as const,
  achievements: ['gamification', 'achievements'] as const,
  dailyQuests: ['gamification', 'quests', 'daily'] as const,
  shopItems: ['gamification', 'shop', 'items'] as const,
};

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  conditionKey: string;
  xpReward: number;
  gemReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
  progress: number;
  target: number;
  percentage: number;
}

export interface AchievementsResponse {
  unlockedCount: number;
  totalCount: number;
  totalTrophyXp: number;
  items: AchievementItem[];
}

export interface DailyQuestItem {
  id: string;
  code: string;
  title: string;
  targetValue: number;
  progress: number;
  percentage: number;
  completed: boolean;
  claimed: boolean;
  claimedAt: string | null;
  xpReward: number;
  gemReward: number;
}

export interface DailyQuestsResponse {
  date: string;
  quests: DailyQuestItem[];
}

export interface ClaimDailyQuestResponse {
  questId: string;
  claimedAt: string;
  xpAwarded: number;
  gemsAwarded: number;
  totalXP: number;
  gems: number;
  level: number;
}

export type ShopItemType = 'STREAK_FREEZE' | 'DOUBLE_XP_BOOST' | 'HEART_REFILL' | 'CUBE_SKIN';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  priceGems: number;
  itemType: ShopItemType;
  ownedQuantity: number;
  equipped: boolean;
}

export interface ShopItemsResponse {
  gems: number;
  hearts: number;
  streakFreezes: number;
  doubleXpUntil: string | null;
  items: ShopItem[];
}

export interface ShopPurchaseResponse {
  purchased: {
    itemSlug: string;
    name: string;
    quantity: number;
    totalCostGems: number;
  };
  gemsRemaining: number;
  hearts: number;
  streakFreezes: number;
  doubleXpUntil: string | null;
  activeCubeSkin: string;
}

export function useAchievements(enabled = true) {
  return useQuery<AchievementsResponse>({
    queryKey: GAMIFICATION_KEYS.achievements,
    queryFn: () => api.get<AchievementsResponse>('/achievements'),
    enabled,
    staleTime: 30_000,
  });
}

export function useDailyQuests(enabled = true) {
  return useQuery<DailyQuestsResponse>({
    queryKey: GAMIFICATION_KEYS.dailyQuests,
    queryFn: () => api.get<DailyQuestsResponse>('/quests/daily'),
    enabled,
    staleTime: 30_000,
  });
}

export function useClaimDailyQuest() {
  const queryClient = useQueryClient();

  return useMutation<ClaimDailyQuestResponse, Error, string>({
    mutationFn: (questId: string) =>
      api.post<ClaimDailyQuestResponse>(`/quests/daily/${questId}/claim`),
    onSuccess: (data) => {
      audioService.playSound('success');
      toast.success(`Đã nhận thưởng nhiệm vụ! +${data.xpAwarded} KN & +${data.gemsAwarded} Đá Quý`);
      void queryClient.invalidateQueries({ queryKey: GAMIFICATION_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      void queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Không thể nhận thưởng nhiệm vụ.');
    },
  });
}

export function useShopItems(enabled = true) {
  return useQuery<ShopItemsResponse>({
    queryKey: GAMIFICATION_KEYS.shopItems,
    queryFn: () => api.get<ShopItemsResponse>('/shop/items'),
    enabled,
    staleTime: 30_000,
  });
}

export function usePurchaseShopItem() {
  const queryClient = useQueryClient();

  return useMutation<ShopPurchaseResponse, Error, ShopPurchaseDto>({
    mutationFn: (dto: ShopPurchaseDto) => api.post<ShopPurchaseResponse>('/shop/purchase', dto),
    onSuccess: (data) => {
      audioService.playSound('success');
      toast.success(
        `Đã mua thành công "${data.purchased.name}"! Còn lại ${data.gemsRemaining.toLocaleString('vi-VN')} Đá Quý.`
      );
      void queryClient.invalidateQueries({ queryKey: GAMIFICATION_KEYS.all });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Giao dịch thất bại. Vui lòng thử lại.');
    },
  });
}
