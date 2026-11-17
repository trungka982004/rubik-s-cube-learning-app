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
  hearts: number;

  // Actions
  setUser: (user: User) => void;
  setUserStats: (stats: UserStats) => void;
  setIsAuthenticated: (authenticated: boolean) => void;
  addLessonProgress: (progress: LessonProgress) => void;
  resetLessonProgress: () => void;
  setCurrentLesson: (lessonId: string | null) => void;
  addAchievement: (achievement: Achievement) => void;
  setDailyChallenge: (challenge: DailyChallenge) => void;
  updateStreak: (increment: boolean) => void;
  addXP: (amount: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setHearts: (hearts: number) => void;
  decrementHearts: () => void;
  reset: () => void;
}

const getInitialProgress = (): LessonProgress[] => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const saved = window.localStorage.getItem('rubiks_lesson_progress');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load lesson progress from localStorage', e);
    }
  }
  return [];
};

const useGameStore = create<GameState>((set) => ({
  // Initial state
  user: null,
  userStats: null,
  isAuthenticated: false,
  lessonProgress: getInitialProgress(),
  currentLessonId: null,
  unlockedAchievements: [],
  dailyChallenge: null,
  isLoading: false,
  error: null,
  hearts: 5,

  // Actions
  setUser: (user) => set({ user, isAuthenticated: true }),
  setUserStats: (userStats) => set({ userStats }),
  setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),

  addLessonProgress: (progress) =>
    set((state) => {
      const existing = state.lessonProgress.find(
        (p) => p.lessonId === progress.lessonId
      );
      const nextProgress = existing
        ? state.lessonProgress.map((p) =>
            p.lessonId === progress.lessonId ? progress : p
          )
        : [...state.lessonProgress, progress];

      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          window.localStorage.setItem('rubiks_lesson_progress', JSON.stringify(nextProgress));
        } catch (e) {
          console.warn('Failed to persist lesson progress', e);
        }
      }

      return {
        lessonProgress: nextProgress,
      };
    }),

  resetLessonProgress: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem('rubiks_lesson_progress');
      } catch (e) {
        console.warn('Failed to remove lesson progress from localStorage', e);
      }
    }
    set({ lessonProgress: [] });
  },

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
  setHearts: (hearts) => set({ hearts }),
  decrementHearts: () =>
    set((state) => ({
      hearts: Math.max(0, state.hearts - 1),
    })),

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
      hearts: 5,
    }),
}));

export default useGameStore;
