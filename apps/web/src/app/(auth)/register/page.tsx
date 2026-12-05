'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { type RegisterDto, registerSchema } from '@cubilingo/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

export default function RegisterPage() {
  const { register: registerMutation } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterDto>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = (values: RegisterDto) => {
    registerMutation.mutate(values);
  };

  return (
    <div className="w-full max-w-md">
      <TactileCard accentTop="blue" className="p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <MascotAvatar variant="cuber" size={88} priority className="mb-3" />
          <h1 className="font-display text-2xl font-black tracking-tight text-white">
            Bắt đầu hành trình Sub-20!
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-duo-text-muted">
            Tạo tài khoản miễn phí để lưu tiến độ 125 bài học CFOP &amp; kỷ lục WCA.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="reg-username"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Tên Speedcuber
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                id="reg-username"
                type="text"
                autoComplete="username"
                placeholder="vd: minh_cfop"
                aria-invalid={Boolean(errors.username)}
                className="pl-10"
                {...register('username')}
              />
            </div>
            {errors.username && (
              <p className="text-xs font-bold text-duo-red">{errors.username.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="reg-email"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                id="reg-email"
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
              htmlFor="reg-password"
              className="font-display text-xs font-extrabold tracking-wider text-duo-text-muted uppercase"
            >
              Mật khẩu (tối thiểu 8 ký tự)
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                placeholder="Tạo mật khẩu an toàn"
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
            variant="blue"
            size="lg"
            fullWidth
            disabled={registerMutation.isPending}
            className="mt-2"
          >
            {registerMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Đang tạo tài khoản...
              </>
            ) : (
              <>
                Tạo tài khoản miễn phí
                <ArrowRight className="size-4" />
              </>
            )}
          </TactileButton>
        </form>

        <div className="mt-6 border-t-2 border-duo-border pt-5 text-center">
          <p className="text-sm font-semibold text-duo-text-muted">
            Đã có tài khoản?{' '}
            <Link
              href="/login"
              className="font-display font-extrabold text-duo-green hover:underline"
            >
              Đăng nhập ngay
            </Link>
          </p>
        </div>
      </TactileCard>
    </div>
  );
}
