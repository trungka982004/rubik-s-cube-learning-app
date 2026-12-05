'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { type LoginDto, loginSchema } from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

export default function LoginPage() {
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginDto>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: LoginDto) => {
    login.mutate(values);
  };

  return (
    <div className="w-full max-w-md">
      <TactileCard accentTop="green" className="p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <MascotAvatar variant="owl" size={88} priority className="mb-3" />
          <h1 className="font-display text-2xl font-black tracking-tight text-white">
            Chào mừng trở lại!
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-duo-text-muted">
            Đăng nhập để giữ chuỗi Streak và đồng bộ lịch sử giải Rubik của bạn.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-email"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="ban@cubilingo.vn"
                aria-invalid={Boolean(errors.email)}
                className="pl-10"
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="text-xs font-bold text-duo-red">{errors.email.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-password"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                aria-invalid={Boolean(errors.password)}
                className="pl-10"
                {...register('password')}
              />
            </div>
            {errors.password && (
              <p className="text-xs font-bold text-duo-red">{errors.password.message}</p>
            )}
          </div>

          <TactileButton
            type="submit"
            variant="green"
            size="lg"
            fullWidth
            disabled={login.isPending}
            className="mt-2"
          >
            {login.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Đang đăng nhập...
              </>
            ) : (
              <>
                Đăng nhập
                <ArrowRight className="size-4" />
              </>
            )}
          </TactileButton>
        </form>

        <div className="mt-6 flex flex-col items-center gap-3 border-t-2 border-duo-border pt-5 text-center">
          <p className="text-sm font-semibold text-duo-text-muted">
            Chưa có tài khoản CubiLingo?{' '}
            <Link
              href="/register"
              className="font-display font-extrabold text-duo-blue hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
          <Link
            href="/learn"
            className="text-xs font-bold text-duo-text-subtle transition-colors hover:text-duo-text-muted"
          >
            Tiếp tục luyện tập với chế độ Khách →
          </Link>
        </div>
      </TactileCard>
    </div>
  );
}
