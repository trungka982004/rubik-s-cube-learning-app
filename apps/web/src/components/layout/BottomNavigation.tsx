'use client';

import { APP_NAV_ITEMS } from '@/components/layout/Sidebar';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const MOBILE_ITEMS = APP_NAV_ITEMS.filter((item) => item.showInBottomNav);

export function BottomNavigation() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed inset-x-0 bottom-0 z-50 flex border-t-2 border-duo-border bg-duo-sidebar/98 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.35)] backdrop-blur-md lg:hidden"
    >
      {MOBILE_ITEMS.map((item) => {
        const active = isActive(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => audioService.playSound('click')}
            className="relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 py-1 focus-visible:outline-2 focus-visible:outline-duo-blue"
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute -top-1.5 h-1 w-8 rounded-b-full bg-duo-green"
              />
            )}
            <span
              className={cn(
                'flex h-8 w-10 items-center justify-center rounded-xl transition-colors',
                active ? 'bg-duo-green/15 text-duo-green' : 'text-duo-text-muted'
              )}
            >
              <Icon className="size-5" />
            </span>
            <span
              className={cn(
                'font-display text-[10px] font-black tracking-wide',
                active ? 'text-duo-green' : 'text-duo-text-muted'
              )}
            >
              {item.shortLabel}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
