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
  Layers,
  type LucideIcon,
  Settings,
  ShieldCheck,
  Star,
  Timer,
  Trophy,
  UserCircle2,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavItemDef {
  label: string;
  shortLabel: string;
  href: string;
  icon: LucideIcon;
  showInBottomNav?: boolean;
  exact?: boolean;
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

export const ADMIN_NAV_ITEMS: readonly NavItemDef[] = [
  {
    label: 'TỔNG QUAN',
    shortLabel: 'TỔNG QUAN',
    href: '/admin',
    icon: BarChart3,
    showInBottomNav: true,
    exact: true,
  },
  {
    label: 'NGƯỜI DÙNG & HOẠT ĐỘNG',
    shortLabel: 'NGƯỜI DÙNG',
    href: '/admin/users',
    icon: Users,
    showInBottomNav: true,
  },
  {
    label: 'GIÁO TRÌNH CFOP',
    shortLabel: 'GIÁO TRÌNH',
    href: '/admin/curriculum',
    icon: BookOpen,
    showInBottomNav: true,
  },
  {
    label: 'NỘI DUNG & SHOP',
    shortLabel: 'NỘI DUNG',
    href: '/admin/content',
    icon: Layers,
    showInBottomNav: true,
  },
  { label: 'CÀI ĐẶT', shortLabel: 'CÀI ĐẶT', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const navItems = isAdmin ? ADMIN_NAV_ITEMS : APP_NAV_ITEMS;

  const isActive = (item: NavItemDef) => {
    if (item.exact || item.href === '/') return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <aside
      aria-label={isAdmin ? 'Điều hướng Quản trị' : 'Điều hướng chính'}
      className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col justify-between border-r-2 border-duo-border bg-duo-sidebar px-3.5 py-4 shadow-[2px_0_16px_rgba(0,0,0,0.28)] lg:flex"
    >
      {/* Top Section: Brand Logo + Navigation */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <Link
          href={isAdmin ? '/admin' : '/'}
          onClick={() => audioService.playSound('click')}
          className="group flex cursor-pointer items-center gap-2.5 rounded-2xl px-2.5 py-1.5 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-duo-blue"
        >
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-xl border-2',
              isAdmin
                ? 'border-duo-gold/50 bg-duo-gold/15 text-duo-gold shadow-[0_3px_0_#a37300]'
                : 'border-duo-green/50 bg-duo-green/15 text-duo-green shadow-[0_3px_0_#1e5000]'
            )}
          >
            {isAdmin ? <ShieldCheck className="size-5" /> : <Box className="size-5" />}
          </div>
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-black tracking-tight text-duo-green lowercase">
                cubilingo
              </span>
              {!isAdmin && (
                <span className="rounded-lg border border-duo-green bg-duo-green/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-green">
                  3x3
                </span>
              )}
            </div>
            {isAdmin && (
              <span className="mt-0.5 inline-flex w-fit rounded-md border border-duo-gold/60 bg-duo-gold/15 px-1.5 py-0.5 font-display text-[9px] font-black tracking-widest text-duo-gold uppercase">
                ADMIN CONSOLE
              </span>
            )}
          </div>
        </Link>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => audioService.playSound('click')}
                className={cn(
                  'flex cursor-pointer items-center gap-3.5 rounded-2xl border-2 px-3.5 py-2.5 font-display text-xs font-extrabold tracking-wider transition-all focus-visible:outline-2 focus-visible:outline-duo-blue',
                  active
                    ? isAdmin
                      ? 'border-duo-gold/50 bg-duo-gold/15 text-duo-gold shadow-[0_3px_0_#a37300]'
                      : 'border-duo-blue/50 bg-duo-blue/12 text-duo-blue shadow-[0_3px_0_#1899d6]'
                    : 'border-transparent text-duo-text-muted hover:bg-white/4 hover:text-white'
                )}
              >
                <Icon
                  className={cn(
                    'size-5 shrink-0',
                    active ? (isAdmin ? 'text-duo-gold' : 'text-duo-blue') : 'text-duo-text-muted'
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: Admin Badge OR Learner Super Promo + Level Pill */}
      {isAdmin ? (
        <div className="mt-4 pt-2">
          <div className="rounded-2xl border-2 border-duo-gold/30 bg-duo-card p-3 shadow-[0_3px_0_#141b20]">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-duo-gold/40 bg-duo-gold/15 text-duo-gold">
                <ShieldCheck className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[10px] font-black tracking-widest text-duo-gold uppercase">
                  QUẢN TRỊ VIÊN
                </p>
                <p className="truncate font-display text-xs font-extrabold text-white">
                  @{user?.username}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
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
      )}
    </aside>
  );
}
