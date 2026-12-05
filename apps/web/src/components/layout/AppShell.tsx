import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { HeaderBar } from '@/components/layout/HeaderBar';
import { Sidebar } from '@/components/layout/Sidebar';
import type { ReactNode } from 'react';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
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
