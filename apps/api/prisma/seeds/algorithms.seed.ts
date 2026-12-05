import type { AlgoCategory, Difficulty, PrismaClient } from '@prisma/client';
import { ALGORITHM_DATABASE } from './data/algorithms.data';

const DIFFICULTY_MAP: Record<string, Difficulty> = {
  Beginner: 'BEGINNER',
  Intermediate: 'INTERMEDIATE',
  Advanced: 'ADVANCED',
};

const SITUATION_MAP: Record<string, string> = {
  'oll-sune': 'oll_sune',
  'oll-anti-sune': 'oll_sune',
  'oll-t-shape': 'oll_cross',
  'oll-headlights': 'oll_cross',
  'pll-t-perm': 'pll_headlights',
  'pll-jb-perm': 'pll_headlights',
  'f2l-basic-right': 'f2l_trigger_right',
  'f2l-basic-left': 'f2l_trigger_left',
};

export async function seedAlgorithms(prisma: PrismaClient): Promise<number> {
  let count = 0;

  for (let i = 0; i < ALGORITHM_DATABASE.length; i += 1) {
    const algo = ALGORITHM_DATABASE[i];
    if (!algo) continue;

    const category = algo.category as AlgoCategory;
    const difficulty = DIFFICULTY_MAP[algo.difficulty] ?? 'BEGINNER';
    const cubeSituationKey = SITUATION_MAP[algo.id] ?? 'solved';

    await prisma.algorithm.upsert({
      where: { id: algo.id },
      update: {
        name: algo.name,
        category,
        subcategory: algo.subcategory ?? null,
        movesCount: algo.movesCount,
        notation: algo.notation,
        triggers: algo.triggers,
        recognition: algo.recognition,
        difficulty,
        cubeSituationKey,
        sortOrder: i + 1,
      },
      create: {
        id: algo.id,
        name: algo.name,
        category,
        subcategory: algo.subcategory ?? null,
        movesCount: algo.movesCount,
        notation: algo.notation,
        triggers: algo.triggers,
        recognition: algo.recognition,
        difficulty,
        cubeSituationKey,
        sortOrder: i + 1,
      },
    });
    count += 1;
  }

  return count;
}
