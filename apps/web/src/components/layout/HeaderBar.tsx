'use client';

import { StatChip } from '@/components/cubilingo/StatChip';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { useUIStore } from '@/stores/useUIStore';
import { Box, Flame, Gem, Heart, LogIn, LogOut, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import Link from 'next/link';

export function HeaderBar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { soundEnabled, setSoundEnabled } = useUIStore();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      audioService.playSound('click');
    }
  };

  if (isAdmin && user) {
    return (
      <header className="fixed inset-x-0 top-0 z-40 h-16 border-b-2 border-duo-border bg-[#131f24]/95 backdrop-blur-md lg:left-64">
        <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Admin Console Identity */}
          <Link
            href="/admin"
            onClick={() => audioService.playSound('click')}
            className="flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-duo-gold/30 bg-duo-gold/8 px-3 py-1.5 transition-colors hover:border-duo-gold/60 focus-visible:outline-2 focus-visible:outline-duo-gold"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-duo-gold/15 text-duo-gold">
              <ShieldCheck className="size-4" />
            </span>
            <div className="leading-tight">
              <p className="font-display text-[9px] font-black tracking-widest text-duo-gold uppercase">
                ADMIN CONSOLE
              </p>
              <p className="font-display text-xs font-extrabold text-white sm:text-sm">
                Quản Trị CubiLingo
              </p>
            </div>
          </Link>

          {/* Right: Admin Badge + Username + Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border-2 border-duo-gold/50 bg-duo-gold/15 px-2.5 font-display text-[11px] font-black tracking-wider text-duo-gold shadow-[0_3px_0_#a37300]">
              <ShieldCheck className="size-4 shrink-0" />
              <span className="hidden sm:inline">QUẢN TRỊ VIÊN</span>
              <span className="sm:hidden">ADMIN</span>
            </span>

            <div className="hidden items-center gap-2 rounded-xl border-2 border-duo-card-border bg-duo-card px-2.5 py-1 sm:flex">
              <span className="flex size-6 items-center justify-center rounded-full border border-duo-gold/60 bg-duo-gold/20 font-display text-xs font-black text-duo-gold">
                {user.username.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[140px] truncate font-display text-xs font-extrabold text-white">
                @{user.username}
              </span>
            </div>

            <TactileButton
              variant="neutral"
              size="sm"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
              aria-label="Đăng xuất tài khoản quản trị"
            >
              <LogOut className="size-3.5 text-duo-red" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </TactileButton>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 border-b-2 border-duo-border bg-[#131f24]/95 backdrop-blur-md lg:left-64">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Active Course Indicator / Mobile Brand */}
        <Link
          href="/learn"
          onClick={() => audioService.playSound('click')}
          className="flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-duo-border bg-white/4 px-3 py-1.5 transition-colors hover:border-duo-card-light-border focus-visible:outline-2 focus-visible:outline-duo-blue"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-duo-green/15 text-duo-green">
            <Box className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="font-display text-[9px] font-black tracking-widest text-duo-green uppercase">
              KHÓA HỌC HIỆN TẠI
            </p>
            <p className="font-display text-xs font-extrabold text-white sm:text-sm">
              Rubik 3x3 CFOP
            </p>
          </div>
        </Link>

        {/* Right: Gamification Chips + Sound + Profile/Login */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="hidden size-9 cursor-pointer items-center justify-center rounded-xl border-2 border-duo-card-border bg-duo-card text-duo-text-muted shadow-[0_3px_0_#141b20] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-duo-blue sm:inline-flex"
          >
            {soundEnabled ? (
              <Volume2 className="size-4 text-duo-blue" />
            ) : (
              <VolumeX className="size-4" />
            )}
          </button>

          <StatChip
            icon={Flame}
            value={user?.streak ?? 0}
            color="orange"
            href="/profile"
            label="Chuỗi ngày luyện tập"
          />

          <StatChip
            icon={Gem}
            value={(user?.gems ?? 0).toLocaleString('vi-VN')}
            color="blue"
            href="/leaderboard"
            label="Đá quý Gems"
            className="hidden sm:inline-flex"
          />

          <StatChip
            icon={Heart}
            value={`${user?.hearts ?? 5}/5`}
            color="red"
            href="/learn"
            label="Tim luyện tập"
          />

          {isAuthenticated && user ? (
            <Link
              href="/profile"
              aria-label={`Hồ sơ của ${user.username}`}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#7fe824] bg-duo-green font-display text-sm font-black text-white shadow-[0_2px_10px_rgba(88,204,2,0.35)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-duo-blue"
            >
              {user.username.charAt(0).toUpperCase()}
            </Link>
          ) : (
            <TactileButton variant="green" size="sm" asChild>
              <Link href="/login">
                <LogIn className="size-3.5" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </Link>
            </TactileButton>
          )}
        </div>
      </div>
    </header>
  );
}
