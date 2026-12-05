'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { ApiError, api } from '@/lib/api';
import type { LessonAttemptDto, LessonAttemptResponse } from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export type DynamicLessonStatus = 'completed' | 'active' | 'locked' | 'chest';

export interface CurriculumLessonNode {
  id: string;
  unitId: string;
  sectionNum: number;
  unitNum: number;
  lessonNum: number;
  globalOrder: number;
  nodeType: 'LESSON' | 'CHEST';
  title: string;
  subtitle: string;
  notation: string | null;
  xpReward: number;
  gemReward: number;
  cubeSituationKey: string;
  status: DynamicLessonStatus;
  completed: boolean;
}

export interface CurriculumUnit {
  id: string;
  sectionNum: number;
  unitNum: number;
  phaseCode: string;
  phaseName: string;
  title: string;
  description: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  guide: {
    summary: string;
    keyTips: string[];
    coreFormulas: { name: string; formula: string }[];
  };
  lessons: CurriculumLessonNode[];
}

export interface CurriculumSection {
  id: string;
  sectionNum: number;
  phaseCode: string;
  phaseName: string;
  title: string;
  description: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  completedLessonsCount: number;
  totalLessonsCount: number;
  units: CurriculumUnit[];
}

export interface CurriculumSectionsResponse {
  completedCount: number;
  totalLessons: number;
  sections: CurriculumSection[];
}

export interface LessonDetailResponse {
  id: string;
  unitId: string;
  sectionNum: number;
  unitNum: number;
  lessonNum: number;
  globalOrder: number;
  nodeType: 'LESSON' | 'CHEST';
  title: string;
  subtitle: string;
  question: string;
  notation: string | null;
  options: string[];
  xpReward: number;
  gemReward: number;
  cubeSituationKey: string;
  status: DynamicLessonStatus;
  completed: boolean;
  explanation?: string;
  meta: {
    sectionTitle: string;
    unitTitle: string;
    unitSummary: string;
    totalInUnit: number;
    lessonIndex: number;
    accentColor: string;
    bevelColor: string;
  };
  nextLessonId: string | null;
}

export interface ClaimChestResponse {
  alreadyClaimed: boolean;
  lessonId: string;
  xpAwarded: number;
  gemsAwarded: number;
  totalXP: number;
  gems: number;
  level: number;
  streak: number;
}

export interface RefillHeartsResponse {
  hearts: number;
  refilledAt: string;
}

export interface ResetProgressResponse {
  success: boolean;
  deletedCount: number;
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
  xpReward: number;
  gemReward: number;
}

export interface DailyQuestsResponse {
  date: string;
  quests: DailyQuestItem[];
}

export const CURRICULUM_SECTIONS_KEY = ['curriculum', 'sections'] as const;
export const curriculumLessonKey = (lessonId: string) =>
  ['curriculum', 'lesson', lessonId] as const;
export const DAILY_QUESTS_KEY = ['gamification', 'quests', 'daily'] as const;

export function findNextUnlockedLesson(data?: CurriculumSectionsResponse): {
  lesson: CurriculumLessonNode;
  unit: CurriculumUnit;
  section: CurriculumSection;
} | null {
  if (!data) return null;
  for (const section of data.sections) {
    for (const unit of section.units) {
      for (const lesson of unit.lessons) {
        if (lesson.status === 'active' || lesson.status === 'chest') {
          return { lesson, unit, section };
        }
      }
    }
  }
  const firstSection = data.sections[0];
  const firstUnit = firstSection?.units[0];
  const firstLesson = firstUnit?.lessons[0];
  if (firstSection && firstUnit && firstLesson) {
    return { lesson: firstLesson, unit: firstUnit, section: firstSection };
  }
  return null;
}

export function useCurriculumSections() {
  return useQuery<CurriculumSectionsResponse>({
    queryKey: CURRICULUM_SECTIONS_KEY,
    queryFn: () => api.get<CurriculumSectionsResponse>('/curriculum/sections'),
    staleTime: 30_000,
  });
}

export function useLessonDetail(lessonId: string) {
  return useQuery<LessonDetailResponse>({
    queryKey: curriculumLessonKey(lessonId),
    queryFn: () =>
      api.get<LessonDetailResponse>(`/curriculum/lessons/${encodeURIComponent(lessonId)}`),
    enabled: Boolean(lessonId),
    staleTime: 30_000,
  });
}

export function useDailyQuests(enabled = true) {
  return useQuery<DailyQuestsResponse | null>({
    queryKey: DAILY_QUESTS_KEY,
    queryFn: async () => {
      try {
        return await api.get<DailyQuestsResponse>('/quests/daily');
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          return null;
        }
        throw err;
      }
    },
    enabled,
    staleTime: 30_000,
    retry: false,
  });
}

export function useAttemptLesson(lessonId: string) {
  const queryClient = useQueryClient();

  return useMutation<LessonAttemptResponse, ApiError, LessonAttemptDto>({
    mutationFn: (dto) =>
      api.post<LessonAttemptResponse>(
        `/progress/lessons/${encodeURIComponent(lessonId)}/attempt`,
        dto
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['curriculum'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
      void queryClient.invalidateQueries({ queryKey: ['solves', 'stats'] });
    },
  });
}

export function useClaimChest() {
  const queryClient = useQueryClient();

  return useMutation<ClaimChestResponse, ApiError, string>({
    mutationFn: (lessonId) =>
      api.post<ClaimChestResponse>(`/progress/lessons/${encodeURIComponent(lessonId)}/claim-chest`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['curriculum'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
      void queryClient.invalidateQueries({ queryKey: ['solves', 'stats'] });
    },
  });
}

export function useRefillHearts() {
  const queryClient = useQueryClient();

  return useMutation<RefillHeartsResponse, ApiError, void>({
    mutationFn: () => api.post<RefillHeartsResponse>('/progress/hearts/refill'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
    },
  });
}

export function usePurchaseHeartRefill() {
  const queryClient = useQueryClient();

  return useMutation<unknown, ApiError, void>({
    mutationFn: () => api.post('/shop/purchase', { itemSlug: 'hearts', quantity: 1 }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
  });
}

export function useResetCurriculumProgress() {
  const queryClient = useQueryClient();

  return useMutation<ResetProgressResponse, ApiError, void>({
    mutationFn: () => api.delete<ResetProgressResponse>('/progress/lessons'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['curriculum'] });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      void queryClient.invalidateQueries({ queryKey: ['statistics'] });
      void queryClient.invalidateQueries({ queryKey: ['solves', 'stats'] });
    },
  });
}
