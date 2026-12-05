'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { ApiError, api } from '@/lib/api';
import { audioService } from '@/lib/audio';
import type {
  AuthUser,
  CubeColorScheme,
  ExperienceLevel,
  LeagueTier,
  LevelProgress,
  UpdateProfileDto,
} from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const PROFILE_KEYS = {
  all: ['profile'] as const,
  me: ['profile', 'me'] as const,
  stats: ['profile', 'stats'] as const,
  friends: ['profile', 'friends'] as const,
};

export interface UserProfileMeResponse extends AuthUser {
  bio: string | null;
  leagueTier: LeagueTier;
  streakFreezes: number;
  doubleXpUntil: string | null;
  heartsInfo: {
    hearts: number;
    nextRegenAt: string | null;
    msUntilNextHeart: number;
  };
  levelProgress: LevelProgress;
  onboarding: {
    completed: boolean;
    experienceLevel: ExperienceLevel | null;
    dailyGoalMinutes: number;
  };
  settings: {
    dailyGoalMinutes: number;
    soundEnabled: boolean;
    useInspection: boolean;
    inspectionVoiceAlerts: boolean;
    notificationsEnabled: boolean;
    activeCubeSkin: CubeColorScheme;
    smartCubeEnabled: boolean;
  };
}

export interface UserProfileStatsResponse {
  userId: string;
  level: number;
  totalXP: number;
  gems: number;
  currentStreak: number;
  longestStreak: number;
  leagueTier: LeagueTier;
  levelProgress: LevelProgress;
  lessonsCompleted: number;
  totalLessons: number;
  solvesCount: number;
  best3x3TimeMs: number | null;
  algorithmsMastered: number;
  totalAlgorithms: number;
  achievementsUnlocked: number;
  totalAchievements: number;
}

export interface FriendItem {
  friendshipId: string;
  status: 'ACCEPTED' | 'PENDING';
  direction: 'outgoing' | 'incoming';
  user: {
    id: string;
    username: string;
    avatarUrl: string | null;
    wcaId: string | null;
    level: number;
    totalXP: number;
    streak: number;
    leagueTier: LeagueTier;
  };
}

export interface UserFriendsResponse {
  friends: FriendItem[];
}

export interface AddFriendPayload {
  username?: string;
  wcaId?: string;
  friendUserId?: string;
}

export interface AddFriendResponse {
  friendship: {
    id: string;
    requesterId: string;
    addresseeId: string;
    status: string;
  };
  autoAccepted: boolean;
}

export function useProfileMe(enabled = true) {
  return useQuery<UserProfileMeResponse>({
    queryKey: PROFILE_KEYS.me,
    queryFn: () => api.get<UserProfileMeResponse>('/users/me'),
    enabled,
    staleTime: 30_000,
  });
}

export function useProfileStats(enabled = true) {
  return useQuery<UserProfileStatsResponse>({
    queryKey: PROFILE_KEYS.stats,
    queryFn: () => api.get<UserProfileStatsResponse>('/users/me/stats'),
    enabled,
    staleTime: 30_000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<UserProfileMeResponse, Error, UpdateProfileDto>({
    mutationFn: (dto: UpdateProfileDto) => api.patch<UserProfileMeResponse>('/users/me', dto),
    onSuccess: (updated) => {
      audioService.playSound('success');
      toast.success('Đã cập nhật hồ sơ thành công!');
      queryClient.setQueryData(PROFILE_KEYS.me, updated);
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEYS.all });
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Không thể cập nhật hồ sơ.');
    },
  });
}

export function useFriends(enabled = true) {
  return useQuery<UserFriendsResponse>({
    queryKey: PROFILE_KEYS.friends,
    queryFn: () => api.get<UserFriendsResponse>('/users/me/friends'),
    enabled,
    staleTime: 30_000,
  });
}

export function useAddFriend() {
  const queryClient = useQueryClient();

  return useMutation<AddFriendResponse, Error, AddFriendPayload>({
    mutationFn: (payload: AddFriendPayload) =>
      api.post<AddFriendResponse>('/users/me/friends', payload),
    onSuccess: (data) => {
      audioService.playSound('success');
      toast.success(
        data.autoAccepted ? 'Đã chấp nhận lời mời kết bạn!' : 'Đã gửi lời mời kết bạn thành công!'
      );
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEYS.friends });
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Không thể gửi lời mời kết bạn.');
    },
  });
}
