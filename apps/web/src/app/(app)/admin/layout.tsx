'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import { BarChart3, BookOpen, Layers, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

const ADMIN_TABS = [
  { href: '/admin', label: 'Tổng quan', icon: BarChart3, exact: true },
  { href: '/admin/users', label: 'Người dùng', icon: Users, exact: false },
  { href: '/admin/curriculum', label: 'Giáo trình CFOP', icon: BookOpen, exact: false },
  { href: '/admin/content', label: 'Nội dung & Shop', icon: Layers, exact: false },
] as const;

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user)) {
      const next = encodeURIComponent(pathname || '/admin');
      router.replace(`/login?next=${next}`);
    }
  }, [isLoading, isAuthenticated, user, pathname, router]);

  if (isLoading || (!isAuthenticated && !user)) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 py-4">
        <TactileCard className="animate-pulse">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-duo-card-light" />
            <div className="space-y-2">
              <div className="h-5 w-48 rounded-lg bg-duo-card-light" />
              <div className="h-3.5 w-72 rounded-lg bg-duo-card-light" />
            </div>
          </div>
        </TactileCard>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['k1', 'k2', 'k3', 'k4'].map((key) => (
            <TactileCard key={key} className="h-32 animate-pulse">
              <div className="h-4 w-24 rounded-lg bg-duo-card-light" />
              <div className="mt-4 h-8 w-20 rounded-xl bg-duo-card-light" />
            </TactileCard>
          ))}
        </div>
      </div>
    );
  }

  if (user && user.role !== 'ADMIN') {
    return (
      <div className="mx-auto flex min-h-[65vh] w-full max-w-xl items-center justify-center py-10">
        <TactileCard accentTop="red" className="w-full text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-3xl border-2 border-duo-red/40 bg-duo-red/15 text-duo-red">
            <ShieldAlert className="size-8" />
          </div>
          <p className="font-display text-xs font-black tracking-widest text-duo-red uppercase">
            LỖI 403 • FORBIDDEN
          </p>
          <h1 className="mt-2 font-display text-2xl font-black text-white sm:text-3xl">
            403 — Không có quyền truy cập
          </h1>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-duo-text-muted">
            Tài khoản <span className="font-bold text-white">{user.username}</span> không có quyền
            Quản trị viên (ADMIN). Vui lòng quay về trang chính để tiếp tục luyện tập CFOP.
          </p>
          <div className="mt-6 flex justify-center">
            <TactileButton variant="blue" size="md" asChild>
              <Link href="/">Quay về Trang chủ</Link>
            </TactileButton>
          </div>
        </TactileCard>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 pb-8">
      {/* Sticky Admin Header & Sub-Navigation */}
      <div className="sticky top-16 z-30 -mx-4 border-b-2 border-duo-border bg-[#131f24]/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl border-2 border-duo-gold/50 bg-duo-gold/15 text-duo-gold shadow-[0_3px_0_#a37300]">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-black tracking-tight text-white sm:text-xl">
                Bảng Điều Khiển Quản Trị
              </h1>
              <p className="text-xs font-semibold text-duo-text-muted">
                Quản lý người dùng, giáo trình CFOP 3D &amp; nội dung CubiLingo
              </p>
            </div>
          </div>

          <nav
            aria-label="Điều hướng Quản trị"
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1.5"
          >
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.exact
                ? pathname === tab.href
                : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => audioService.playSound('click')}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 font-display text-xs font-extrabold tracking-wider uppercase transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                    active
                      ? 'bg-duo-blue/15 text-duo-blue shadow-[0_3px_0_#1899d6]'
                      : 'text-duo-text-muted hover:bg-white/5 hover:text-white'
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Active Admin Page */}
      <div>{children}</div>
    </div>
  );
}
