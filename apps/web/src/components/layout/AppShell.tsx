'use client';

import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { HeaderBar } from '@/components/layout/HeaderBar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { ShieldCheck } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

export interface AppShellProps {
  children: ReactNode;
}

function isAllowedAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/settings';
}

export function AppShell({ children }: AppShellProps) {
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const isAdmin = user?.role === 'ADMIN';
  const shouldRedirectAdmin = isAdmin && !isAllowedAdminPath(pathname);

  useEffect(() => {
    if (shouldRedirectAdmin) {
      router.replace('/admin');
    }
  }, [shouldRedirectAdmin, router]);

  if (shouldRedirectAdmin) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-duo-bg px-4 text-duo-text">
        <div className="flex size-14 animate-pulse items-center justify-center rounded-2xl border-2 border-duo-gold/50 bg-duo-gold/15 text-duo-gold shadow-[0_4px_0_#a37300]">
          <ShieldCheck className="size-7" />
        </div>
        <div className="text-center">
          <p className="font-display text-sm font-black tracking-wider text-duo-gold uppercase">
            ADMIN CONSOLE
          </p>
          <p className="mt-1 text-sm font-semibold text-duo-text-muted">
            Đang chuyển hướng đến Bảng Điều Khiển Quản Trị...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-duo-bg text-duo-text">
      <Sidebar />
      <HeaderBar />
      <main className="min-h-dvh pt-16 pb-20 lg:pl-64 lg:pb-8">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-5 sm:px-6 sm:py-6">{children}</div>
      </main>
      <BottomNavigation />
    </div>
  );
}
