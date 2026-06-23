import axios, { AxiosInstance } from 'axios';

/**
 * API Client for Rubik's Learn backend
 * Connects to Node/Express backend
 */

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';

class APIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for adding auth tokens
    this.client.interceptors.request.use(
      (config) => {
        // Add auth token if available
        const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  // Auth Endpoints
  async register(email: string, password: string, username: string) {
    return this.client.post('/auth/register', { email, password, username });
  }

  async login(email: string, password: string) {
    return this.client.post('/auth/login', { email, password });
  }

  async logout() {
    return this.client.post('/auth/logout');
  }

  // User Endpoints
  async getUser(userId: string) {
    return this.client.get(`/users/${userId}`);
  }

  async updateUser(userId: string, data: any) {
    return this.client.put(`/users/${userId}`, data);
  }

  async getUserStats(userId: string) {
    return this.client.get(`/users/${userId}/stats`);
  }

  // Lesson Endpoints
  async getLessons() {
    return this.client.get('/lessons');
  }

  async getLesson(lessonId: string) {
    return this.client.get(`/lessons/${lessonId}`);
  }

  async completeLessonQuiz(userId: string, lessonId: string, score: number) {
    return this.client.post(`/lessons/${lessonId}/complete`, { userId, score });
  }

  // Progress Endpoints
  async getLessonProgress(userId: string) {
    return this.client.get(`/progress/lessons`, { params: { userId } });
  }

  async saveLessonProgress(userId: string, lessonId: string, progress: any) {
    return this.client.post('/progress/lessons', {
      userId,
      lessonId,
      ...progress,
    });
  }

  // Achievement Endpoints
  async getAchievements(userId: string) {
    return this.client.get(`/achievements`, { params: { userId } });
  }

  async unlockAchievement(userId: string, achievementId: string) {
    return this.client.post(`/achievements/${achievementId}/unlock`, { userId });
  }

  // Practice Endpoints
  async savePracticeSession(userId: string, sessionData: any) {
    return this.client.post('/practice/sessions', {
      userId,
      ...sessionData,
    });
  }

  async getPracticeSessions(userId: string) {
    return this.client.get('/practice/sessions', { params: { userId } });
  }

  // Leaderboard Endpoints
  async getLeaderboard(limit: number = 50) {
    return this.client.get('/leaderboard', { params: { limit } });
  }

  async getUserRank(userId: string) {
    return this.client.get(`/leaderboard/rank/${userId}`);
  }

  // Daily Challenge Endpoints
  async getDailyChallenge(date?: string) {
    return this.client.get('/challenges/daily', { params: { date } });
  }

  async completeDailyChallenge(userId: string, challengeId: string) {
    return this.client.post(`/challenges/${challengeId}/complete`, { userId });
  }
}

export const apiClient = new APIClient();

export default apiClient;
