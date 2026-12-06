'use client';

import { ApiError, api } from '@/lib/api';
import { audioService } from '@/lib/audio';
import { syncGuestDataToServer } from '@/lib/guest-sync';
import type {
  AuthResponse,
  AuthUser,
  LoginDto,
  OnboardingDto,
  RegisterDto,
  UserSettingsDto,
} from '@cubilingo/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export const AUTH_QUERY_KEY = ['auth', 'me'] as const;

interface AuthMeResponse {
  user: AuthUser | null;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const meQuery = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await api.get<AuthMeResponse>('/auth/session', { skipAuthRefresh: true });
        return res.user ?? null;
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          return null;
        }
        throw err;
      }
    },
    staleTime: 60_000,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (dto: LoginDto) => api.post<AuthResponse>('/auth/login', dto),
    onSuccess: async (data) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      audioService.playSound('success');

      if (data.user.role === 'ADMIN') {
        toast.success(`Chào mừng Quản trị viên, ${data.user.username}!`);
        router.replace('/admin');
        return;
      }

      const synced = await syncGuestDataToServer();
      if (synced.lessonsSynced > 0 || synced.solvesSynced > 0) {
        toast.success(
          `Đã đồng bộ ${synced.lessonsSynced} bài học & ${synced.solvesSynced} lần giải lên tài khoản!`
        );
      } else {
        toast.success(`Chào mừng trở lại, ${data.user.username}!`);
      }

      if (!data.user.onboardingCompleted) {
        router.replace('/onboarding');
      } else {
        router.replace('/');
      }
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại.');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (dto: RegisterDto) => api.post<AuthResponse>('/auth/register', dto),
    onSuccess: async (data) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      audioService.playSound('success');
      await syncGuestDataToServer();
      toast.success('Tạo tài khoản CubiLingo thành công!');
      router.replace('/onboarding');
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Đăng ký thất bại. Vui lòng thử lại.');
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSettled: () => {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
      router.replace('/login');
    },
  });

  const onboardingMutation = useMutation({
    mutationFn: (dto: OnboardingDto) => api.patch<{ user?: AuthUser }>('/users/me/onboarding', dto),
    onSuccess: (data) => {
      if (data?.user) {
        queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      } else {
        void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      }
      audioService.playSound('success');
      toast.success('Đã thiết lập lộ trình học Rubik của bạn!');
      router.replace('/learn');
    },
    onError: (err) => {
      audioService.playSound('failure');
      toast.error(err instanceof ApiError ? err.message : 'Không thể lưu thiết lập khởi đầu.');
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (dto: UserSettingsDto) => api.patch<{ user?: AuthUser }>('/users/me/settings', dto),
    onSuccess: (data) => {
      if (data?.user) {
        queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      }
      void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.success('Đã lưu cài đặt!');
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : 'Không thể đồng bộ cài đặt lên máy chủ.');
    },
  });

  return {
    user: meQuery.data ?? null,
    isLoading: meQuery.isLoading,
    isAuthenticated: Boolean(meQuery.data),
    refetch: meQuery.refetch,
    login: loginMutation,
    register: registerMutation,
    logout: logoutMutation,
    completeOnboarding: onboardingMutation,
    updateSettings: updateSettingsMutation,
  };
}
