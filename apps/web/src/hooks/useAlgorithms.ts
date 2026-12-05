'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { DAILY_QUESTS_KEY } from '@/hooks/useCurriculum';
import type { ApiError } from '@/lib/api';
import { api } from '@/lib/api';
import type {
  AlgorithmCategory,
  AlgorithmDifficulty,
  RecordDrillDto,
  ToggleMasteryDto,
} from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface AlgorithmItem {
  id: string;
  name: string;
  category: AlgorithmCategory;
  subcategory: string | null;
  movesCount: number;
  notation: string;
  triggers: string | null;
  recognition: string;
  difficulty: AlgorithmDifficulty;
  cubeSituationKey: string | null;
  mastered: boolean;
  masteredAt: string | null;
  bestTimeMs: number | null;
  drillCount: number;
}

export interface ListAlgorithmsResponse {
  items: AlgorithmItem[];
  total: number;
  page: number;
  limit: number;
  masteredCount: number;
  totalAlgorithms: number;
  masteryPercentage: number;
}

export interface ToggleMasteryResponse {
  algorithmId: string;
  mastered: boolean;
  masteredAt: string | null;
  xpAwarded: number;
}

export interface RecordDrillResponse {
  drill: {
    id: string;
    algorithmId: string;
    timeMs: number;
    accurate: boolean;
    isPb: boolean;
    createdAt: string;
  };
  bestTimeMs: number | null;
  drillCount: number;
  xpAwarded: number;
}

export interface ListAlgorithmsParams {
  category?: AlgorithmCategory;
  difficulty?: AlgorithmDifficulty;
  mastery?: 'ALL' | 'MASTERED' | 'LEARNING';
  search?: string;
  page?: number;
  limit?: number;
}

export const algorithmsListKey = (params: ListAlgorithmsParams = {}) =>
  ['algorithms', 'list', params] as const;

export function useAlgorithmsList(params: ListAlgorithmsParams = {}) {
  const { category, difficulty, mastery, search, page = 1, limit = 50 } = params;

  return useQuery<ListAlgorithmsResponse>({
    queryKey: algorithmsListKey({ category, difficulty, mastery, search, page, limit }),
    queryFn: () => {
      const qs = new URLSearchParams();
      if (category) qs.set('category', category);
      if (difficulty) qs.set('difficulty', difficulty);
      if (mastery && mastery !== 'ALL') qs.set('mastery', mastery);
      if (search?.trim()) qs.set('search', search.trim());
      qs.set('page', String(page));
      qs.set('limit', String(limit));
      return api.get<ListAlgorithmsResponse>(`/algorithms?${qs.toString()}`);
    },
    staleTime: 30_000,
  });
}

export function useToggleAlgorithmMastery() {
  const queryClient = useQueryClient();

  return useMutation<ToggleMasteryResponse, ApiError, { id: string; mastered: boolean }>({
    mutationFn: ({ id, mastered }) => {
      const body: ToggleMasteryDto = { mastered };
      return api.put<ToggleMasteryResponse>(`/algorithms/${encodeURIComponent(id)}/mastery`, body);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['algorithms'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DAILY_QUESTS_KEY });
    },
  });
}

export function useRecordAlgorithmDrill() {
  const queryClient = useQueryClient();

  return useMutation<RecordDrillResponse, ApiError, { id: string; dto: RecordDrillDto }>({
    mutationFn: ({ id, dto }) =>
      api.post<RecordDrillResponse>(`/algorithms/${encodeURIComponent(id)}/drills`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['algorithms'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: DAILY_QUESTS_KEY });
    },
  });
}
