'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import {
  Award,
  BarChart3,
  BookOpen,
  Box,
  Dumbbell,
  Home,
  type LucideIcon,
  Settings,
  ShieldCheck,
  Star,
  Timer,
  Trophy,
  UserCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavItemDef {
  label: string;
  shortLabel: string;
  href: string;
  icon: LucideIcon;
  showInBottomNav?: boolean;
}

export const APP_NAV_ITEMS: readonly NavItemDef[] = [
  { label: 'TRANG CHỦ', shortLabel: 'HOME', href: '/', icon: Home, showInBottomNav: true },
  { label: 'HỌC CFOP', shortLabel: 'HỌC', href: '/learn', icon: Box, showInBottomNav: true },
  { label: 'KÝ HIỆU', shortLabel: 'KÝ TỰ', href: '/explore', icon: BookOpen },
  {
    label: 'ALGO GYM',
    shortLabel: 'GYM',
    href: '/practice',
    icon: Dumbbell,
    showInBottomNav: true,
  },
  { label: 'BẤM GIỜ WCA', shortLabel: 'TIMER', href: '/timer', icon: Timer, showInBottomNav: true },
  { label: 'THỐNG KÊ', shortLabel: 'STATS', href: '/statistics', icon: BarChart3 },
  {
    label: 'BẢNG XẾP HẠNG',
    shortLabel: 'HẠNG',
    href: '/leaderboard',
    icon: Trophy,
    showInBottomNav: true,
  },
  { label: 'THÀNH TÍCH', shortLabel: 'CÚP', href: '/achievements', icon: Award },
  {
    label: 'HỒ SƠ',
    shortLabel: 'HỒ SƠ',
    href: '/profile',
    icon: UserCircle2,
    showInBottomNav: true,
  },
  { label: 'CÀI ĐẶT', shortLabel: 'CÀI ĐẶT', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside
      aria-label="Điều hướng chính"
      className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col justify-between border-r-2 border-duo-border bg-duo-sidebar px-3.5 py-4 shadow-[2px_0_16px_rgba(0,0,0,0.28)] lg:flex"
    >
      {/* Top Section: Brand Logo + Navigation */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <Link
          href="/"
          onClick={() => audioService.playSound('click')}
          className="group flex cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 py-1.5 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-duo-blue"
        >
          <div className="flex size-9 items-center justify-center rounded-xl border-2 border-duo-green/50 bg-duo-green/15 text-duo-green shadow-[0_3px_0_#1e5000]">
            <Box className="size-5" />
          </div>
          <span className="font-display text-2xl font-black tracking-tight text-duo-green lowercase">
            cubilingo
          </span>
          <span className="rounded-lg border border-duo-green bg-duo-green/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-green">
            3x3
          </span>
        </Link>

        <nav className="flex flex-col gap-1">
          {APP_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => audioService.playSound('click')}
                className={cn(
                  'flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 px-3.5 py-2.5 font-display text-xs font-extrabold tracking-wider transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                  active
                    ? 'border-duo-blue/50 bg-duo-blue/12 text-duo-blue shadow-[0_3px_0_#1899d6]'
                    : 'border-transparent text-duo-text-muted hover:bg-white/4 hover:text-white'
                )}
              >
                <Icon
                  className={cn(
                    'size-5 shrink-0',
                    active ? 'text-duo-blue' : 'text-duo-text-muted'
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user?.role === 'ADMIN' && (
            <Link
              href="/admin"
              onClick={() => audioService.playSound('click')}
              className={cn(
                'mt-1 flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 px-3.5 py-2.5 font-display text-xs font-extrabold tracking-wider transition-all focus-visible:outline-2 focus-visible:outline-duo-gold',
                isActive('/admin')
                  ? 'border-duo-gold/60 bg-duo-gold/15 text-duo-gold shadow-[0_3px_0_#d99b00]'
                  : 'border-duo-gold/25 bg-duo-gold/5 text-duo-gold/90 hover:border-duo-gold/50 hover:bg-duo-gold/12 hover:text-duo-gold'
              )}
            >
              <ShieldCheck className="size-5 shrink-0 text-duo-gold" />
              <span>QUẢN TRỊ</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Bottom Section: Super Promo + Level Pill */}
      <div className="mt-4 flex flex-col gap-3 pt-2">
        <div className="rounded-2xl border-2 border-duo-card-border bg-duo-card p-3 shadow-[0_4px_0_#141b20]">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="rounded-md border border-duo-gold bg-duo-gold/15 px-1.5 py-0.5 font-display text-[10px] font-black tracking-wider text-duo-gold">
              SUPER
            </span>
            <MascotAvatar variant="owl" size={38} />
          </div>
          <p className="font-display text-xs font-extrabold text-white">Rubik Super Pro</p>
          <p className="mt-0.5 mb-2.5 text-[11px] font-semibold leading-snug text-duo-text-muted">
            Mở khóa 57 OLL, 21 PLL &amp; phân tích 3D tốc độ
          </p>
          <TactileButton variant="blue" size="sm" fullWidth asChild>
            <Link href="/leaderboard">KHÁM PHÁ CỬA HÀNG</Link>
          </TactileButton>
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-duo-card-border bg-duo-card px-3 py-2 shadow-[0_3px_0_#141b20]">
          <div className="flex items-center gap-2">
            <Star className="size-4 fill-duo-gold text-duo-gold" />
            <span className="font-display text-xs font-extrabold text-white">
              {user ? `Cấp ${user.level} Cuber` : 'Khách Luyện Tập'}
            </span>
          </div>
          <span className="rounded-md bg-duo-green/20 px-2 py-0.5 font-display text-[10px] font-black text-duo-green">
            CFOP
          </span>
        </div>
      </div>
    </aside>
  );
}
