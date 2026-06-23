import { Achievement, User, LessonProgress } from '@/types';
import { ACHIEVEMENTS } from '@/data/lessons';

/**
 * Check if user should unlock an achievement
 */
export const checkAchievementUnlock = (
  condition: Achievement['condition'],
  user: User | null,
  lessonProgress: LessonProgress[],
  quizScore?: number
): boolean => {
  if (!user) return false;

  switch (condition) {
    case 'first_lesson':
      return lessonProgress.length > 0;

    case 'first_practice':
      // Would need practice history from store
      return false;

    case 'streak_7':
      return user.streak >= 7;

    case 'streak_30':
      return user.streak >= 30;

    case 'all_lessons':
      // Assuming 8 lessons total
      return lessonProgress.filter((p) => p.completed).length === 8;

    case 'speedcuber':
      // Would need practice time tracking
      return false;

    case 'quiz_perfect':
      return quizScore === 100;

    case 'level_10':
      return user.level >= 10;

    case 'level_25':
      return user.level >= 25;

    default:
      return false;
  }
};

/**
 * Calculate XP for level up
 */
export const calculateXPForLevel = (level: number): number => {
  return level * 500;
};

/**
 * Get current level from XP
 */
export const getLevelFromXP = (totalXP: number): number => {
  return Math.floor(totalXP / 500) + 1;
};

/**
 * Get progress to next level
 */
export const getProgressToNextLevel = (totalXP: number): { current: number; total: number; percentage: number } => {
  const currentLevelXP = totalXP % 500;
  const totalLevelXP = 500;
  const percentage = (currentLevelXP / totalLevelXP) * 100;

  return {
    current: currentLevelXP,
    total: totalLevelXP,
    percentage,
  };
};

/**
 * Get achievement by condition
 */
export const getAchievementByCondition = (condition: Achievement['condition']): Achievement | undefined => {
  return ACHIEVEMENTS.find((a) => a.condition === condition);
};

/**
 * Format streak display
 */
export const formatStreak = (streak: number): string => {
  if (streak === 0) return 'Start a new streak';
  if (streak === 1) return '1 day - Keep going!';
  if (streak === 7) return '🔥 1 week streak!';
  if (streak === 30) return '⚡ 1 month streak!';
  if (streak === 100) return '👑 100 day legend!';
  return `${streak} days`;
};

/**
 * Calculate rank from XP (for leaderboard)
 */
export const calculateRank = (userXP: number, allUsersXP: number[]): number => {
  const usersAbove = allUsersXP.filter((xp) => xp > userXP).length;
  return usersAbove + 1;
};

/**
 * Get next achievement suggestions
 */
export const getNextAchievements = (
  user: User | null,
  unlockedIds: string[],
  lessonProgress: LessonProgress[]
): Achievement[] => {
  if (!user) return [];

  const locked = ACHIEVEMENTS.filter((a) => !unlockedIds.includes(a.id));

  return locked
    .map((achievement) => {
      let progress = 0;
      let total = 1;

      switch (achievement.condition) {
        case 'streak_7':
          progress = Math.min(user.streak, 7);
          total = 7;
          break;
        case 'streak_30':
          progress = Math.min(user.streak, 30);
          total = 30;
          break;
        case 'all_lessons':
          progress = lessonProgress.filter((p) => p.completed).length;
          total = 8;
          break;
        case 'level_10':
          progress = Math.min(user.level, 10);
          total = 10;
          break;
        case 'level_25':
          progress = Math.min(user.level, 25);
          total = 25;
          break;
        default:
          progress = 0;
          break;
      }

      return { ...achievement, progress, total };
    })
    .sort((a, b) => (b.progress / (b.total || 1)) - (a.progress / (a.total || 1)))
    .slice(0, 3);
};

/**
 * Get motivational message based on user stats
 */
export const getMotivationalMessage = (user: User | null, streak: number): string => {
  if (!user) return 'Welcome to Rubik\'s Learn!';

  if (streak === 0) {
    return 'Time to start a new streak! 🔥';
  }

  if (streak % 7 === 0 && streak > 0) {
    return `Amazing! ${streak} days in a row! 🎉`;
  }

  if (user.level % 5 === 0 && user.level > 0) {
    return `Level ${user.level} reached! You're doing great! 🚀`;
  }

  const messages = [
    'Keep up the momentum!',
    'You\'re getting better every day!',
    'Great progress today!',
    'On fire! 🔥',
    'Way to go! 💪',
  ];

  return messages[Math.floor(Math.random() * messages.length)];
};

export default {
  checkAchievementUnlock,
  calculateXPForLevel,
  getLevelFromXP,
  getProgressToNextLevel,
  getAchievementByCondition,
  formatStreak,
  calculateRank,
  getNextAchievements,
  getMotivationalMessage,
};
