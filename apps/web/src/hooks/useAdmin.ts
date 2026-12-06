'use client';

import { AUTH_QUERY_KEY } from '@/hooks/useAuth';
import { ApiError, api } from '@/lib/api';
import type {
  AdminAchievementInput,
  AdminAchievementPatchInput,
  AdminAlgorithmInput,
  AdminAlgorithmPatchInput,
  AdminCreateDeletionRequestDto,
  AdminDailyQuestInput,
  AdminDailyQuestPatchInput,
  AdminGrantUserResourcesDto,
  AdminLessonInput,
  AdminLessonPatchInput,
  AdminResolveDeletionRequestDto,
  AdminSectionInput,
  AdminSectionPatchInput,
  AdminShopItemInput,
  AdminShopItemPatchInput,
  AdminUnitInput,
  AdminUnitPatchInput,
  AdminUpdateUserRoleDto,
  AdminUpdateUserStatusDto,
  AdminUsersQueryDto,
  AlgorithmCategory,
  AlgorithmDifficulty,
  CFOPPhaseCode,
  CubeSituationKey,
  DeletionRequestStatus,
  LessonNodeType,
  ShopItemType,
  UnitCoreFormula,
  UserRole,
} from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// ─── Response Interfaces ─────────────────────────────────────────────

export interface AdminDailySeriesPoint {
  date: string;
  signups: number;
  solves: number;
}

export interface AdminCfopPhaseBreakdown {
  sectionNum: number;
  phaseCode: CFOPPhaseCode;
  phaseName?: string;
  completedLessons: number;
}

export interface AdminAnalyticsOverview {
  totalUsers: number;
  proUsers?: number;
  bannedUsers?: number;
  activeUsers7d: number;
  totalLessonsCompleted: number;
  totalSolves: number;
  totalXp: number;
  topCfopPhases?: AdminCfopPhaseBreakdown[];
  dailySeries?: AdminDailySeriesPoint[];
}

export interface AdminUserItem {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  isPro: boolean;
  isBanned: boolean;
  bannedAt?: string | null;
  level: number;
  totalXp: number;
  totalXP?: number;
  gems: number;
  hearts: number;
  streak: number;
  lastActiveDate?: string | null;
  createdAt: string;
}

export interface AdminUsersResponse {
  items: AdminUserItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface AdminLessonRecord {
  id: string;
  unitId: string;
  sectionNum: number;
  unitNum: number;
  lessonNum: number;
  globalOrder: number;
  nodeType: LessonNodeType;
  title: string;
  subtitle: string;
  question: string;
  notation: string | null;
  options: string[];
  correctAnswer: number;
  explanation: string;
  xpReward: number;
  gemReward: number;
  cubeSituationKey: CubeSituationKey | null;
}

export interface AdminUnitRecord {
  id: string;
  sectionId: string;
  sectionNum: number;
  unitNum: number;
  phaseCode: CFOPPhaseCode;
  phaseName: string;
  title: string;
  description: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  guideSummary: string;
  guideTips: string[];
  coreFormulas: UnitCoreFormula[];
  lessons?: AdminLessonRecord[];
}

export interface AdminSectionRecord {
  id: string;
  sectionNum: number;
  phaseCode: CFOPPhaseCode;
  phaseName: string;
  title: string;
  description: string;
  accentColor: string;
  bevelColor: string;
  bgColor: string;
  units?: AdminUnitRecord[];
}

export interface AdminAlgorithmRecord {
  id: string;
  name: string;
  category: AlgorithmCategory;
  subcategory: string | null;
  movesCount: number;
  notation: string;
  triggers: string;
  recognition: string;
  difficulty: AlgorithmDifficulty;
  cubeSituationKey: CubeSituationKey | null;
  sortOrder: number;
}

export interface AdminShopItemRecord {
  id: string;
  name: string;
  description: string;
  icon: string;
  priceGems: number;
  itemType: ShopItemType;
  isActive: boolean;
}

export interface AdminAchievementRecord {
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

export interface AdminDailyQuestRecord {
  id: string;
  date: string;
  code: string;
  title: string;
  targetValue: number;
  xpReward: number;
  gemReward: number;
}

export interface AdminLeaderboardRolloverResult {
  promoted?: number;
  demoted?: number;
  stayed?: number;
  processedWeeks?: number;
  message?: string;
}

export type AdminActivityCubeType = '2x2' | '3x3' | '4x4' | '5x5';
export type AdminActivityRange = '7d' | '30d' | 'all';

export interface AdminUserActivityProfile {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  role: UserRole;
  isPro: boolean;
  isBanned: boolean;
  bannedAt: string | null;
  level: number;
  totalXp: number;
  gems: number;
  hearts: number;
  currentStreak: number;
  longestStreak: number;
  leagueTier: string;
  createdAt: string;
  lastActiveDate: string | null;
}

export interface AdminUserSolveSummary {
  totalSolves: number;
  validSolves: number;
  dnfCount: number;
  pbMs: number | null;
  meanMs: number | null;
  ao5Ms: number | null;
  ao12Ms: number | null;
}

export interface AdminUserCubeBreakdownItem {
  cubeType: AdminActivityCubeType;
  count: number;
  pbMs: number | null;
}

export interface AdminUserSolveTrendPoint {
  index: number;
  timeSec: number;
  timeMs: number;
  solvedAt: string;
  isPb: boolean;
}

export interface AdminUserSolveDistributionBucket {
  bucket: string;
  count: number;
}

export interface AdminUserRecentSolve {
  id: string;
  cubeType: AdminActivityCubeType;
  rawTimeMs: number;
  effectiveTimeMs: number | null;
  penalty: string;
  scramble: string;
  isPb: boolean;
  solvedAt: string;
}

export interface AdminUserLearningSummary {
  completedLessonsCount: number;
  totalLessonsCount: number;
  masteredAlgorithmsCount: number;
  totalAlgorithmsCount: number;
}

export interface AdminUserSectionProgressItem {
  sectionNum: number;
  phaseCode: CFOPPhaseCode;
  title: string;
  completed: number;
  total: number;
}

export interface AdminUserRecentLesson {
  lessonId: string;
  title: string;
  sectionNum: number;
  unitNum: number;
  completed: boolean;
  bestScore: number;
  attempts: number;
  completedAt: string | null;
}

export interface AdminUserXpTransaction {
  id: string;
  amount: number;
  source: string;
  referenceId: string | null;
  createdAt: string;
}

export interface AdminUserActivityResponse {
  user: AdminUserActivityProfile;
  filter: {
    cubeType: AdminActivityCubeType;
    range: AdminActivityRange;
  };
  solveSummary: AdminUserSolveSummary;
  cubeBreakdown: AdminUserCubeBreakdownItem[];
  solveTrend: AdminUserSolveTrendPoint[];
  solveDistribution: AdminUserSolveDistributionBucket[];
  recentSolves: AdminUserRecentSolve[];
  learningSummary: AdminUserLearningSummary;
  sectionProgress: AdminUserSectionProgressItem[];
  recentLessons: AdminUserRecentLesson[];
  recentXpTransactions: AdminUserXpTransaction[];
}

// ─── Query Keys ──────────────────────────────────────────────────────

export const ADMIN_KEYS = {
  all: ['admin'] as const,
  analytics: ['admin', 'analytics'] as const,
  users: (params?: Partial<AdminUsersQueryDto>) => ['admin', 'users', params ?? {}] as const,
  userActivity: (userId: string, cubeType: AdminActivityCubeType, range: AdminActivityRange) =>
    ['admin', 'users', userId, 'activity', cubeType, range] as const,
  sections: ['admin', 'curriculum', 'sections'] as const,
  units: ['admin', 'curriculum', 'units'] as const,
  lessons: ['admin', 'curriculum', 'lessons'] as const,
  algorithms: (category?: AlgorithmCategory | 'ALL') =>
    ['admin', 'algorithms', category ?? 'ALL'] as const,
  shopItems: ['admin', 'shop-items'] as const,
  achievements: ['admin', 'achievements'] as const,
  dailyQuests: ['admin', 'daily-quests'] as const,
  deletionRequests: ['admin', 'deletion-requests'] as const,
};

export interface AdminDeletionRequestRecord {
  id: string;
  targetUserId: string;
  targetEmail: string;
  targetUsername: string;
  requestedById: string;
  requestedByEmail: string;
  reason: string;
  sqlCommand: string;
  status: DeletionRequestStatus;
  emailStatus: 'SENT' | 'FAILED' | 'NOT_CONFIGURED' | string;
  emailRecipient: string | null;
  emailError: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback;
}

function unwrapList<T>(res: T[] | { items: T[] } | { data: T[] } | undefined): T[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if ('items' in res && Array.isArray(res.items)) return res.items;
  if ('data' in res && Array.isArray(res.data)) return res.data;
  return [];
}

// ─── Analytics & Leaderboard Rollover ────────────────────────────────

export function useAdminAnalytics() {
  return useQuery<AdminAnalyticsOverview>({
    queryKey: ADMIN_KEYS.analytics,
    queryFn: () => api.get<AdminAnalyticsOverview>('/admin/analytics/overview'),
    staleTime: 30_000,
  });
}

export function useAdminRolloverLeaderboard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.post<AdminLeaderboardRolloverResult>('/admin/leaderboard/rollover'),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.analytics });
      void queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      toast.success(res?.message ?? 'Đã chốt bảng xếp hạng tuần thành công!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể chốt bảng xếp hạng tuần.'));
    },
  });
}

// ─── User Management ─────────────────────────────────────────────────

export function useAdminUsers(params: Partial<AdminUsersQueryDto> = {}) {
  const queryString = new URLSearchParams();
  if (params.search?.trim()) queryString.set('search', params.search.trim());
  if (params.role) queryString.set('role', params.role);
  if (typeof params.isPro === 'boolean') queryString.set('isPro', String(params.isPro));
  if (typeof params.isBanned === 'boolean') queryString.set('isBanned', String(params.isBanned));
  if (typeof params.limit === 'number') queryString.set('limit', String(params.limit));
  if (typeof params.offset === 'number') queryString.set('offset', String(params.offset));

  const qs = queryString.toString();
  const path = qs ? `/admin/users?${qs}` : '/admin/users';

  return useQuery<AdminUsersResponse>({
    queryKey: ADMIN_KEYS.users(params),
    queryFn: async () => {
      const res = await api.get<AdminUsersResponse | AdminUserItem[]>(path);
      if (Array.isArray(res)) {
        return {
          items: res,
          total: res.length,
          limit: params.limit ?? 20,
          offset: params.offset ?? 0,
        };
      }
      return {
        items: res.items ?? [],
        total: res.total ?? res.items?.length ?? 0,
        limit: res.limit ?? params.limit ?? 20,
        offset: res.offset ?? params.offset ?? 0,
      };
    },
  });
}

export function useAdminUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminUpdateUserRoleDto }) =>
      api.patch<AdminUserItem>(`/admin/users/${encodeURIComponent(id)}/role`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.analytics });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success('Đã cập nhật vai trò người dùng!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể cập nhật vai trò người dùng.'));
    },
  });
}

export function useAdminUpdateUserStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminUpdateUserStatusDto }) =>
      api.patch<AdminUserItem>(`/admin/users/${encodeURIComponent(id)}/status`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.analytics });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success('Đã cập nhật trạng thái tài khoản!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể cập nhật trạng thái tài khoản.'));
    },
  });
}

export function useAdminGrantUserResources() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminGrantUserResourcesDto }) =>
      api.post<AdminUserItem>(`/admin/users/${encodeURIComponent(id)}/grant`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.analytics });
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success('Đã điều chỉnh XP / Gems / Tim cho người dùng!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể điều chỉnh tài nguyên người dùng.'));
    },
  });
}

export function useAdminUserActivity(
  userId: string,
  cubeType: AdminActivityCubeType = '3x3',
  range: AdminActivityRange = '30d'
) {
  const qs = new URLSearchParams({ cubeType, range }).toString();

  return useQuery<AdminUserActivityResponse>({
    queryKey: ADMIN_KEYS.userActivity(userId, cubeType, range),
    queryFn: () =>
      api.get<AdminUserActivityResponse>(
        `/admin/users/${encodeURIComponent(userId)}/activity?${qs}`
      ),
    enabled: Boolean(userId),
    staleTime: 15_000,
  });
}

export function useDeleteAdminUserSolve(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (solveId: string) =>
      api.delete<{ deleted: boolean; solveId: string }>(
        `/admin/users/${encodeURIComponent(userId)}/solves/${encodeURIComponent(solveId)}`
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users', userId, 'activity'] });
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.analytics });
      toast.success('Đã xóa lượt giải của người dùng!');
    },
    onError: (err) => {
      toast.error(getErrorMessage(err, 'Không thể xóa lượt giải này.'));
    },
  });
}

// ─── Curriculum CRUD (Sections, Units, Lessons) ──────────────────────

export function useAdminSections() {
  return useQuery<AdminSectionRecord[]>({
    queryKey: ADMIN_KEYS.sections,
    queryFn: async () => {
      const res = await api.get<AdminSectionRecord[] | { items: AdminSectionRecord[] }>(
        '/admin/curriculum/sections'
      );
      return unwrapList(res);
    },
  });
}

export function useAdminUnits() {
  return useQuery<AdminUnitRecord[]>({
    queryKey: ADMIN_KEYS.units,
    queryFn: async () => {
      const res = await api.get<AdminUnitRecord[] | { items: AdminUnitRecord[] }>(
        '/admin/curriculum/units'
      );
      return unwrapList(res);
    },
  });
}

export function useAdminLessons() {
  return useQuery<AdminLessonRecord[]>({
    queryKey: ADMIN_KEYS.lessons,
    queryFn: async () => {
      const res = await api.get<AdminLessonRecord[] | { items: AdminLessonRecord[] }>(
        '/admin/curriculum/lessons'
      );
      return unwrapList(res);
    },
  });
}

function invalidateCurriculumCaches(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: ['admin', 'curriculum'] });
  void queryClient.invalidateQueries({ queryKey: ['curriculum'] });
}

export function useAdminCreateSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminSectionInput) =>
      api.post<AdminSectionRecord>('/admin/curriculum/sections', dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã tạo phần (Section) mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo phần học.')),
  });
}

export function useAdminUpdateSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminSectionPatchInput }) =>
      api.patch<AdminSectionRecord>(`/admin/curriculum/sections/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã cập nhật phần học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật phần học.')),
  });
}

export function useAdminDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/curriculum/sections/${encodeURIComponent(id)}`),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã xóa phần học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa phần học.')),
  });
}

export function useAdminCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminUnitInput) => api.post<AdminUnitRecord>('/admin/curriculum/units', dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã tạo chương (Unit) mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo chương học.')),
  });
}

export function useAdminUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminUnitPatchInput }) =>
      api.patch<AdminUnitRecord>(`/admin/curriculum/units/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã cập nhật chương học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật chương học.')),
  });
}

export function useAdminDeleteUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/curriculum/units/${encodeURIComponent(id)}`),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã xóa chương học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa chương học.')),
  });
}

export function useAdminCreateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminLessonInput) =>
      api.post<AdminLessonRecord>('/admin/curriculum/lessons', dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã tạo bài học mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo bài học.')),
  });
}

export function useAdminUpdateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminLessonPatchInput }) =>
      api.patch<AdminLessonRecord>(`/admin/curriculum/lessons/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã cập nhật bài học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật bài học.')),
  });
}

export function useAdminDeleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/curriculum/lessons/${encodeURIComponent(id)}`),
    onSuccess: () => {
      invalidateCurriculumCaches(queryClient);
      toast.success('Đã xóa bài học!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa bài học.')),
  });
}

// ─── Algorithms CRUD ─────────────────────────────────────────────────

export function useAdminAlgorithms(category?: AlgorithmCategory | 'ALL') {
  const path =
    category && category !== 'ALL'
      ? `/admin/algorithms?category=${encodeURIComponent(category)}`
      : '/admin/algorithms';

  return useQuery<AdminAlgorithmRecord[]>({
    queryKey: ADMIN_KEYS.algorithms(category),
    queryFn: async () => {
      const res = await api.get<AdminAlgorithmRecord[] | { items: AdminAlgorithmRecord[] }>(path);
      return unwrapList(res);
    },
  });
}

export function useAdminCreateAlgorithm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminAlgorithmInput) =>
      api.post<AdminAlgorithmRecord>('/admin/algorithms', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'algorithms'] });
      void queryClient.invalidateQueries({ queryKey: ['algorithms'] });
      toast.success('Đã thêm thuật toán mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể thêm thuật toán.')),
  });
}

export function useAdminUpdateAlgorithm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminAlgorithmPatchInput }) =>
      api.patch<AdminAlgorithmRecord>(`/admin/algorithms/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'algorithms'] });
      void queryClient.invalidateQueries({ queryKey: ['algorithms'] });
      toast.success('Đã cập nhật thuật toán!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật thuật toán.')),
  });
}

export function useAdminDeleteAlgorithm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/algorithms/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'algorithms'] });
      void queryClient.invalidateQueries({ queryKey: ['algorithms'] });
      toast.success('Đã xóa thuật toán!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa thuật toán.')),
  });
}

// ─── Shop Items CRUD ─────────────────────────────────────────────────

export function useAdminShopItems() {
  return useQuery<AdminShopItemRecord[]>({
    queryKey: ADMIN_KEYS.shopItems,
    queryFn: async () => {
      const res = await api.get<AdminShopItemRecord[] | { items: AdminShopItemRecord[] }>(
        '/admin/shop-items'
      );
      return unwrapList(res);
    },
  });
}

export function useAdminCreateShopItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminShopItemInput) =>
      api.post<AdminShopItemRecord>('/admin/shop-items', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.shopItems });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã thêm vật phẩm cửa hàng!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể thêm vật phẩm.')),
  });
}

export function useAdminUpdateShopItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminShopItemPatchInput }) =>
      api.patch<AdminShopItemRecord>(`/admin/shop-items/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.shopItems });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã cập nhật vật phẩm cửa hàng!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật vật phẩm.')),
  });
}

export function useAdminDeleteShopItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/shop-items/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.shopItems });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã xóa vật phẩm cửa hàng!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa vật phẩm.')),
  });
}

// ─── Achievements CRUD ───────────────────────────────────────────────

export function useAdminAchievements() {
  return useQuery<AdminAchievementRecord[]>({
    queryKey: ADMIN_KEYS.achievements,
    queryFn: async () => {
      const res = await api.get<AdminAchievementRecord[] | { items: AdminAchievementRecord[] }>(
        '/admin/achievements'
      );
      return unwrapList(res);
    },
  });
}

export function useAdminCreateAchievement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminAchievementInput) =>
      api.post<AdminAchievementRecord>('/admin/achievements', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.achievements });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã tạo huy hiệu mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo huy hiệu.')),
  });
}

export function useAdminUpdateAchievement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminAchievementPatchInput }) =>
      api.patch<AdminAchievementRecord>(`/admin/achievements/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.achievements });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã cập nhật huy hiệu!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật huy hiệu.')),
  });
}

export function useAdminDeleteAchievement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/achievements/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.achievements });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã xóa huy hiệu!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa huy hiệu.')),
  });
}

// ─── Daily Quests CRUD ───────────────────────────────────────────────

export function useAdminDailyQuests() {
  return useQuery<AdminDailyQuestRecord[]>({
    queryKey: ADMIN_KEYS.dailyQuests,
    queryFn: async () => {
      const res = await api.get<AdminDailyQuestRecord[] | { items: AdminDailyQuestRecord[] }>(
        '/admin/daily-quests'
      );
      return unwrapList(res);
    },
  });
}

export function useAdminCreateDailyQuest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: AdminDailyQuestInput) =>
      api.post<AdminDailyQuestRecord>('/admin/daily-quests', dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.dailyQuests });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã tạo nhiệm vụ ngày mới!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo nhiệm vụ ngày.')),
  });
}

export function useAdminUpdateDailyQuest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminDailyQuestPatchInput }) =>
      api.patch<AdminDailyQuestRecord>(`/admin/daily-quests/${encodeURIComponent(id)}`, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.dailyQuests });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã cập nhật nhiệm vụ ngày!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật nhiệm vụ ngày.')),
  });
}

export function useAdminDeleteDailyQuest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/daily-quests/${encodeURIComponent(id)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.dailyQuests });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
      toast.success('Đã xóa nhiệm vụ ngày!');
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể xóa nhiệm vụ ngày.')),
  });
}

// ─── Deletion Requests (Google Gmail Notification Queue) ─────────────

export function useAdminDeletionRequests(status?: DeletionRequestStatus) {
  return useQuery<AdminDeletionRequestRecord[]>({
    queryKey: [...ADMIN_KEYS.deletionRequests, status ?? 'ALL'],
    queryFn: async () => {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      const res = await api.get<{ items: AdminDeletionRequestRecord[] }>(
        `/admin/deletion-requests${qs}`
      );
      return res.items ?? [];
    },
  });
}

export function useAdminCreateDeletionRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, dto }: { userId: string; dto: AdminCreateDeletionRequestDto }) =>
      api.post<{ request: AdminDeletionRequestRecord }>(
        `/admin/users/${encodeURIComponent(userId)}/deletion-request`,
        dto
      ),
    onSuccess: ({ request }) => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.deletionRequests });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      if (request.emailStatus === 'SENT') {
        toast.success(`Đã tạo yêu cầu xóa & gửi email Gmail tới ${request.emailRecipient}!`);
      } else if (request.emailStatus === 'NOT_CONFIGURED') {
        toast.warning(
          'Đã lưu yêu cầu vào hàng đợi (chưa cấu hình GMAIL_USER / GMAIL_APP_PASSWORD).'
        );
      } else {
        toast.warning('Đã lưu yêu cầu vào hàng đợi nhưng gửi Gmail thất bại — xem chi tiết lỗi.');
      }
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể tạo yêu cầu xóa tài khoản.')),
  });
}

export function useAdminResolveDeletionRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AdminResolveDeletionRequestDto }) =>
      api.patch<{ request: AdminDeletionRequestRecord }>(
        `/admin/deletion-requests/${encodeURIComponent(id)}`,
        dto
      ),
    onSuccess: ({ request }) => {
      void queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.deletionRequests });
      toast.success(
        request.status === 'COMPLETED'
          ? 'Đã đánh dấu hoàn tất xóa trên DB!'
          : 'Đã từ chối yêu cầu xóa.'
      );
    },
    onError: (err) => toast.error(getErrorMessage(err, 'Không thể cập nhật trạng thái yêu cầu.')),
  });
}
