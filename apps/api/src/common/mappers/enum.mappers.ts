import type {
  AlgorithmDifficulty,
  CubeColorScheme,
  ExperienceLevel,
  SolvePenalty,
  WCACubeType,
} from '@cubilingo/shared';
import type {
  CubeColorScheme as PrismaCubeColorScheme,
  CubeType as PrismaCubeType,
  Difficulty as PrismaDifficulty,
  ExperienceLevel as PrismaExperienceLevel,
  SolvePenalty as PrismaSolvePenalty,
} from '@prisma/client';

export const CUBE_TYPE_TO_PRISMA: Record<WCACubeType, PrismaCubeType> = {
  '2x2': 'CUBE_2X2',
  '3x3': 'CUBE_3X3',
  '4x4': 'CUBE_4X4',
  '5x5': 'CUBE_5X5',
};

export const PRISMA_TO_CUBE_TYPE: Record<PrismaCubeType, WCACubeType> = {
  CUBE_2X2: '2x2',
  CUBE_3X3: '3x3',
  CUBE_4X4: '4x4',
  CUBE_5X5: '5x5',
};

export const PENALTY_TO_PRISMA: Record<SolvePenalty, PrismaSolvePenalty> = {
  none: 'NONE',
  '+2': 'PLUS_2',
  DNF: 'DNF',
};

export const PRISMA_TO_PENALTY: Record<PrismaSolvePenalty, SolvePenalty> = {
  NONE: 'none',
  PLUS_2: '+2',
  DNF: 'DNF',
};

export const EXPERIENCE_TO_PRISMA: Record<ExperienceLevel, PrismaExperienceLevel> = {
  never_solved: 'NEVER_SOLVED',
  beginner: 'BEGINNER',
  intermediate: 'INTERMEDIATE',
  speedcuber: 'SPEEDCUBER',
};

export const PRISMA_TO_EXPERIENCE: Record<PrismaExperienceLevel, ExperienceLevel> = {
  NEVER_SOLVED: 'never_solved',
  BEGINNER: 'beginner',
  INTERMEDIATE: 'intermediate',
  SPEEDCUBER: 'speedcuber',
};

export const SKIN_TO_PRISMA: Record<CubeColorScheme, PrismaCubeColorScheme> = {
  standard: 'STANDARD',
  cyberpunk: 'CYBERPUNK',
  pastel: 'PASTEL',
  carbon: 'CARBON',
};

export const PRISMA_TO_SKIN: Record<PrismaCubeColorScheme, CubeColorScheme> = {
  STANDARD: 'standard',
  CYBERPUNK: 'cyberpunk',
  PASTEL: 'pastel',
  CARBON: 'carbon',
};

export const DIFFICULTY_TO_PRISMA: Record<AlgorithmDifficulty, PrismaDifficulty> = {
  Beginner: 'BEGINNER',
  Intermediate: 'INTERMEDIATE',
  Advanced: 'ADVANCED',
};

export const PRISMA_TO_DIFFICULTY: Record<PrismaDifficulty, AlgorithmDifficulty> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};
