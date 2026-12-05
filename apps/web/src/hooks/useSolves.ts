'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { ApiError, api } from '@/lib/api';
import type {
  BatchSyncSolvesDto,
  CreateSolveDto,
  SessionStats,
  SolvePenalty,
  WCACubeType,
} from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface SerializedSolve {
  id: string;
  sessionId: string;
  cubeType: WCACubeType;
  scramble: string;
  rawTimeMs: number;
  timeMs: number;
  effectiveTimeMs: number | null;
  penalty: SolvePenalty;
  inspectionUsed: boolean;
  isPb: boolean;
  splits: {
    crossMs: number;
    f2lMs: number;
    ollMs: number;
    pllMs: number;
  } | null;
  clientId: string | null;
  solvedAt: string;
}

export interface ListSolvesResponse {
  items: SerializedSolve[];
  nextCursor: string | null;
  sessionStats: SessionStats;
}

export interface CreateSolveResponse {
  solve: SerializedSolve;
  duplicate: boolean;
  xpAwarded: number;
  isPb: boolean;
}

export interface BatchSyncSolvesResponse {
  syncedCount: number;
  skippedCount: number;
  xpAwarded: number;
  items: SerializedSolve[];
}

export interface UpdatePenaltyResponse {
  solve: SerializedSolve;
}

export interface DeleteSolveResponse {
  success: boolean;
  id: string;
}

export interface ClearSessionResponse {
  success: boolean;
  sessionId: string;
  deletedCount: number;
}

export const solvesListKey = (cubeType?: WCACubeType, sessionId?: string) =>
  ['solves', 'list', cubeType ?? 'all', sessionId ?? 'default'] as const;

export function useSolvesList(options: {
  cubeType?: WCACubeType;
  sessionId?: string;
  limit?: number;
  enabled?: boolean;
}) {
  const { cubeType, sessionId, limit = 100, enabled = true } = options;

  return useQuery<ListSolvesResponse | null>({
    queryKey: solvesListKey(cubeType, sessionId),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (cubeType) params.set('cubeType', cubeType);
      if (sessionId) params.set('sessionId', sessionId);
      params.set('limit', String(limit));
      try {
        return await api.get<ListSolvesResponse>(`/solves?${params.toString()}`);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          return null;
        }
        throw err;
      }
    },
    enabled,
    staleTime: 15_000,
    retry: false,
  });
}

export function useCreateSolve() {
  const queryClient = useQueryClient();

  return useMutation<CreateSolveResponse, ApiError, CreateSolveDto>({
    mutationFn: (dto) => api.post<CreateSolveResponse>('/solves', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['solves'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
  });
}

export function useBatchSyncSolves() {
  const queryClient = useQueryClient();

  return useMutation<BatchSyncSolvesResponse, ApiError, BatchSyncSolvesDto>({
    mutationFn: (dto) => api.post<BatchSyncSolvesResponse>('/solves/batch', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['solves'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
  });
}

export function useUpdateSolvePenalty() {
  const queryClient = useQueryClient();

  return useMutation<UpdatePenaltyResponse, ApiError, { id: string; penalty: SolvePenalty }>({
    mutationFn: ({ id, penalty }) =>
      api.patch<UpdatePenaltyResponse>(`/solves/${encodeURIComponent(id)}/penalty`, { penalty }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['solves'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
}

export function useDeleteSolve() {
  const queryClient = useQueryClient();

  return useMutation<DeleteSolveResponse, ApiError, string>({
    mutationFn: (id) => api.delete<DeleteSolveResponse>(`/solves/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['solves'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
}

export function useClearSolveSession() {
  const queryClient = useQueryClient();

  return useMutation<ClearSessionResponse, ApiError, string>({
    mutationFn: (sessionId) =>
      api.delete<ClearSessionResponse>(`/solves/sessions/${encodeURIComponent(sessionId)}/clear`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['solves'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
    },
  });
}
