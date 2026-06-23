import { create } from 'zustand';
import { User, UserStats, LessonProgress, Achievement, DailyChallenge } from '@/types';

interface GameState {
  // User data
  user: User | null;
  userStats: UserStats | null;
  isAuthenticated: boolean;

  // Progress tracking
  lessonProgress: LessonProgress[];
  currentLessonId: string | null;
  unlockedAchievements: Achievement[];
  dailyChallenge: DailyChallenge | null;

  // UI state
  isLoading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User) => void;
  setUserStats: (stats: UserStats) => void;
  setIsAuthenticated: (authenticated: boolean) => void;
  addLessonProgress: (progress: LessonProgress) => void;
  setCurrentLesson: (lessonId: string | null) => void;
  addAchievement: (achievement: Achievement) => void;
  setDailyChallenge: (challenge: DailyChallenge) => void;
  updateStreak: (increment: boolean) => void;
  addXP: (amount: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const useGameStore = create<GameState>((set) => ({
  // Initial state
  user: null,
  userStats: null,
  isAuthenticated: false,
  lessonProgress: [],
  currentLessonId: null,
  unlockedAchievements: [],
  dailyChallenge: null,
  isLoading: false,
  error: null,

  // Actions
  setUser: (user) => set({ user, isAuthenticated: true }),
  setUserStats: (userStats) => set({ userStats }),
  setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),

  addLessonProgress: (progress) =>
    set((state) => {
      const existing = state.lessonProgress.find(
        (p) => p.lessonId === progress.lessonId
      );
      if (existing) {
        return {
          lessonProgress: state.lessonProgress.map((p) =>
            p.lessonId === progress.lessonId ? progress : p
          ),
        };
      }
      return {
        lessonProgress: [...state.lessonProgress, progress],
      };
    }),

  setCurrentLesson: (lessonId) => set({ currentLessonId: lessonId }),

  addAchievement: (achievement) =>
    set((state) => {
      const exists = state.unlockedAchievements.some((a) => a.id === achievement.id);
      if (!exists) {
        return {
          unlockedAchievements: [...state.unlockedAchievements, achievement],
        };
      }
      return state;
    }),

  setDailyChallenge: (challenge) => set({ dailyChallenge: challenge }),

  updateStreak: (increment) =>
    set((state) => {
      if (!state.user) return state;
      return {
        user: {
          ...state.user,
          streak: increment ? state.user.streak + 1 : 0,
        },
      };
    }),

  addXP: (amount) =>
    set((state) => {
      if (!state.user) return state;
      const newXP = state.user.totalXP + amount;
      const newLevel = Math.floor(newXP / 500) + 1;
      return {
        user: {
          ...state.user,
          totalXP: newXP,
          level: newLevel,
        },
      };
    }),

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  reset: () =>
    set({
      user: null,
      userStats: null,
      isAuthenticated: false,
      lessonProgress: [],
      currentLessonId: null,
      unlockedAchievements: [],
      dailyChallenge: null,
      isLoading: false,
      error: null,
    }),
}));

export default useGameStore;
