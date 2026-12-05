import { Box } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col bg-duo-bg text-duo-text">
      {/* Subtle radial glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-[38rem] -translate-x-1/2 rounded-full bg-duo-green/8 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-duo-blue/6 blur-3xl" />
      </div>

      {/* Top minimal brand bar */}
      <header className="relative z-10 flex h-16 items-center justify-between px-6">
        <Link
          href="/"
          className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-duo-blue"
        >
          <span className="flex size-9 items-center justify-center rounded-xl border-2 border-duo-green/50 bg-duo-green/15 text-duo-green shadow-[0_3px_0_#1e5000]">
            <Box className="size-5" />
          </span>
          <span className="font-display text-2xl font-black tracking-tight text-duo-green lowercase">
            cubilingo
          </span>
        </Link>
      </header>

      {/* Main centered container */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}
