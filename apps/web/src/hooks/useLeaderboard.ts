'use client';

import { api } from '@/lib/api';
import type { LeagueTier } from '@cubilingo/shared';
import { useQuery } from '@tanstack/react-query';

export const LEADERBOARD_KEYS = {
  all: ['leaderboard'] as const,
  weekly: ['leaderboard', 'weekly'] as const,
  global: (limit: number, offset: number) => ['leaderboard', 'global', limit, offset] as const,
  me: ['leaderboard', 'me'] as const,
};

export interface WeeklyRankingEntry {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string | null;
  level: number;
  weeklyXP: number;
  totalXP: number;
  streak: number;
  isCurrentUser: boolean;
  zone: 'promote' | 'stay' | 'demote';
}

export interface WeeklyLeaderboardResponse {
  weekStart: string;
  weekEndsAt: string;
  secondsRemaining: number;
  leagueTier: LeagueTier;
  cohortId: string;
  promoteTopN: number;
  demoteBottomN: number;
  myRanking: WeeklyRankingEntry | null;
  rankings: WeeklyRankingEntry[];
}

export interface GlobalRankingEntry {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string | null;
  level: number;
  totalXP: number;
  streak: number;
  leagueTier: LeagueTier;
  isCurrentUser: boolean;
}

export interface GlobalLeaderboardResponse {
  totalUsers: number;
  limit: number;
  offset: number;
  rankings: GlobalRankingEntry[];
}

export interface MyLeaderboardRankResponse {
  userId: string;
  globalRank: number;
  totalUsers: number;
  leagueTier: LeagueTier;
  weeklyRank: number | null;
  weeklyXP: number;
  totalXP: number;
  level: number;
}

export function useWeeklyLeaderboard(enabled = true) {
  return useQuery<WeeklyLeaderboardResponse>({
    queryKey: LEADERBOARD_KEYS.weekly,
    queryFn: () => api.get<WeeklyLeaderboardResponse>('/leaderboard/weekly'),
    enabled,
    staleTime: 30_000,
  });
}

export function useGlobalLeaderboard(limit = 50, offset = 0, enabled = true) {
  return useQuery<GlobalLeaderboardResponse>({
    queryKey: LEADERBOARD_KEYS.global(limit, offset),
    queryFn: () =>
      api.get<GlobalLeaderboardResponse>(`/leaderboard/global?limit=${limit}&offset=${offset}`),
    enabled,
    staleTime: 30_000,
  });
}

export function useMyLeaderboardRank(enabled = true) {
  return useQuery<MyLeaderboardRankResponse>({
    queryKey: LEADERBOARD_KEYS.me,
    queryFn: () => api.get<MyLeaderboardRankResponse>('/leaderboard/me'),
    enabled,
    staleTime: 30_000,
  });
}
