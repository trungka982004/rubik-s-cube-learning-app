// User and Progress Types
export interface User {
  id: string;
  username: string;
  email: string;
  level: number;
  totalXP: number;
  streak: number;
  lastActiveDate: string;
  createdAt: string;
}

export interface UserStats {
  userId: string;
  lessonsCompleted: number;
  totalPracticeTime: number;
  bestTime: number;
  currentStreak: number;
  longestStreak: number;
  achievements: string[];
}

// Lesson Types
export interface Lesson {
  id: string;
  title: string;
  description: string;
  order: number;
  content: LessonContent[];
  quiz: QuizQuestion[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedDuration: number; // in minutes
  xpReward: number;
}

export interface LessonContent {
  type: 'text' | 'image' | '3d' | 'video';
  title: string;
  description: string;
  data: string; // URL or embedded data
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

// User Progress Types
export interface LessonProgress {
  userId: string;
  lessonId: string;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
  quizScore?: number;
}

// Gamification Types
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: 'first_lesson' | 'first_practice' | 'streak_7' | 'streak_30' | 'all_lessons' | 'speedcuber' | 'quiz_perfect' | 'level_10' | 'level_25';
  points: number;
}

export interface DailyChallenge {
  id: string;
  date: string;
  lessonId: string;
  objective: string;
  targetTime?: number; // in seconds
  xpBonus: number;
  completed: boolean;
}

export interface Leaderboard {
  userId: string;
  username: string;
  level: number;
  totalXP: number;
  streak: number;
  rank: number;
}

// 3D Cube Types
export interface CubeState {
  faces: CubeFace[];
  rotations: number;
  timer: number;
  isSolved: boolean;
}

export interface CubeFace {
  name: 'U' | 'D' | 'L' | 'R' | 'F' | 'B';
  colors: string[][];
}

export interface CubeMove {
  face: string;
  direction: 'clockwise' | 'counterclockwise';
  double?: boolean;
}

// Practice Session Types
export interface PracticeSession {
  id: string;
  userId: string;
  startedAt: string;
  endedAt?: string;
  moves: number;
  time: number;
  isSolved: boolean;
  cubeScramble: string;
}
