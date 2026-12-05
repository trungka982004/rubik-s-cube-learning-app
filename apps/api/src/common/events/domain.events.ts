import type { AlgoCategory, CubeType } from '@prisma/client';

export const DOMAIN_EVENTS = {
  LESSON_COMPLETED: 'lesson.completed',
  SOLVE_RECORDED: 'solve.recorded',
  ALGORITHM_MASTERED: 'algorithm.mastered',
  STREAK_UPDATED: 'streak.updated',
  XP_EARNED: 'xp.earned',
} as const;

export interface LessonCompletedEvent {
  userId: string;
  lessonId: string;
  xpAwarded: number;
  isChest: boolean;
}

export interface SolveRecordedEvent {
  userId: string;
  solveId: string;
  cubeType: CubeType;
  effectiveTimeMs: number | null;
  isPb: boolean;
  xpAwarded: number;
}

export interface AlgorithmMasteredEvent {
  userId: string;
  algorithmId: string;
  category: AlgoCategory;
  xpAwarded: number;
}

export interface XpEarnedEvent {
  userId: string;
  amount: number;
  totalXp: number;
  level: number;
  streak: number;
}
