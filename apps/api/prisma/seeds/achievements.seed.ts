import type { PrismaClient } from '@prisma/client';

export interface AchievementSeedData {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  conditionKey: string;
  targetValue: number;
  xpReward: number;
  gemReward: number;
}

export const ACHIEVEMENTS_SEED: AchievementSeedData[] = [
  {
    id: 'achievement-first-lesson',
    title: 'Khởi Đầu Cuber',
    description: 'Hoàn thành bài học Rubik đầu tiên của bạn',
    icon: '🎓',
    color: '#58CC02',
    conditionKey: 'first_lesson',
    targetValue: 1,
    xpReward: 25,
    gemReward: 10,
  },
  {
    id: 'achievement-section-1',
    title: 'Bậc Thầy Dấu Thập',
    description: 'Hoàn thành 25 bài học trong Phần 1 (White Cross)',
    icon: '🧩',
    color: '#58CC02',
    conditionKey: 'lessons_25',
    targetValue: 25,
    xpReward: 150,
    gemReward: 50,
  },
  {
    id: 'achievement-all-lessons',
    title: 'Đại Sư CFOP',
    description: 'Hoàn thành toàn bộ 125 bài học CFOP',
    icon: '📚',
    color: '#FFC800',
    conditionKey: 'all_lessons',
    targetValue: 125,
    xpReward: 500,
    gemReward: 200,
  },
  {
    id: 'achievement-first-solve',
    title: 'Bắt Đầu Bấm Giờ',
    description: 'Hoàn thành lần giải WCA đầu tiên trong Speed Timer',
    icon: '⏱️',
    color: '#1CB0F6',
    conditionKey: 'first_solve',
    targetValue: 1,
    xpReward: 25,
    gemReward: 10,
  },
  {
    id: 'achievement-sub-60',
    title: 'Phá Mốc Sub-60s',
    description: 'Giải khối 3×3 dưới 60 giây',
    icon: '⚙️',
    color: '#1CB0F6',
    conditionKey: 'sub_60_3x3',
    targetValue: 60000,
    xpReward: 100,
    gemReward: 25,
  },
  {
    id: 'achievement-sub-30',
    title: 'Tốc Độ Sub-30s',
    description: 'Giải khối 3×3 dưới 30 giây',
    icon: '⚡',
    color: '#FF9600',
    conditionKey: 'sub_30_3x3',
    targetValue: 30000,
    xpReward: 150,
    gemReward: 40,
  },
  {
    id: 'achievement-sub-15',
    title: 'Chớp Mắt Sub-15s',
    description: 'Giải khối 3×3 dưới 15 giây',
    icon: '🚀',
    color: '#CE82FF',
    conditionKey: 'sub_15_3x3',
    targetValue: 15000,
    xpReward: 250,
    gemReward: 75,
  },
  {
    id: 'achievement-streak-7',
    title: 'Ngọn Lửa Bền Bỉ',
    description: 'Duy trì chuỗi luyện tập 7 ngày liên tiếp',
    icon: '🔥',
    color: '#FF9600',
    conditionKey: 'streak_7',
    targetValue: 7,
    xpReward: 75,
    gemReward: 30,
  },
  {
    id: 'achievement-streak-30',
    title: 'Huyền Thoại 30 Ngày',
    description: 'Duy trì chuỗi luyện tập 30 ngày liên tiếp',
    icon: '👑',
    color: '#FFC800',
    conditionKey: 'streak_30',
    targetValue: 30,
    xpReward: 250,
    gemReward: 100,
  },
  {
    id: 'achievement-algo-pll',
    title: 'Bậc Thầy PLL',
    description: 'Thuộc toàn bộ các thuật toán PLL trong Algorithm Gym',
    icon: '🏆',
    color: '#CE82FF',
    conditionKey: 'algo_pll_master',
    targetValue: 8,
    xpReward: 200,
    gemReward: 60,
  },
  {
    id: 'achievement-level-10',
    title: 'Ngôi Sao Speedcubing',
    description: 'Đạt cấp độ 10 trên hành trình CubiLingo',
    icon: '⭐',
    color: '#FFC800',
    conditionKey: 'level_10',
    targetValue: 10,
    xpReward: 150,
    gemReward: 50,
  },
  {
    id: 'achievement-diamond-league',
    title: 'Giải Đấu Kim Cương',
    description: 'Thăng hạng lên Giải Đấu Kim Cương',
    icon: '💎',
    color: '#38BDF8',
    conditionKey: 'diamond_league',
    targetValue: 1,
    xpReward: 300,
    gemReward: 100,
  },
];

export async function seedAchievements(prisma: PrismaClient): Promise<number> {
  for (const item of ACHIEVEMENTS_SEED) {
    await prisma.achievement.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        description: item.description,
        icon: item.icon,
        color: item.color,
        conditionKey: item.conditionKey,
        targetValue: item.targetValue,
        xpReward: item.xpReward,
        gemReward: item.gemReward,
      },
      create: item,
    });
  }

  return ACHIEVEMENTS_SEED.length;
}
