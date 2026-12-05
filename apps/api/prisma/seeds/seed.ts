import { PrismaClient } from '@prisma/client';
import { seedAchievements } from './achievements.seed';
import { seedAlgorithms } from './algorithms.seed';
import { seedCurriculum } from './curriculum.seed';
import { seedShopItems } from './shop.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Starting CubiLingo idempotent database seed...');

  const curriculum = await seedCurriculum(prisma);
  console.log(
    `[seed] Curriculum: ${curriculum.sections} sections, ${curriculum.units} units, ${curriculum.lessons} lessons`
  );

  const algorithms = await seedAlgorithms(prisma);
  console.log(`[seed] Algorithms: ${algorithms} cases`);

  const achievements = await seedAchievements(prisma);
  console.log(`[seed] Achievements: ${achievements} badges`);

  const shopItems = await seedShopItems(prisma);
  console.log(`[seed] Shop items: ${shopItems} items`);

  console.log('[seed] Completed successfully.');
}

main()
  .catch((error) => {
    console.error('[seed] Failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
