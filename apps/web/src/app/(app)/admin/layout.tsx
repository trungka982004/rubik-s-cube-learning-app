'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { useAuth } from '@/hooks/useAuth';
import { audioService } from '@/lib/audio';
import { cn } from '@/lib/utils';
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

const ADMIN_TABS = [
  { href: '/admin', label: 'Tổng quan', icon: BarChart3, exact: true },
  { href: '/admin/users', label: 'Người dùng & Hoạt động', icon: Users, exact: false },
  { href: '/admin/curriculum', label: 'Giáo trình CFOP', icon: BookOpen, exact: false },
  { href: '/admin/content', label: 'Nội dung & Shop', icon: Layers, exact: false },
] as const;

function getSectionMeta(pathname: string): {
  title: string;
  subtitle: string;
  crumbs: Array<{ label: string; href?: string }>;
} {
  if (pathname === '/admin') {
    return {
      title: 'Tổng quan hệ thống',
      subtitle: 'Theo dõi chỉ số người dùng, lượt giải WCA và tiến độ giáo trình CFOP',
      crumbs: [{ label: 'Tổng quan' }],
    };
  }
  if (pathname === '/admin/users') {
    return {
      title: 'Người dùng & Hoạt động',
      subtitle: 'Quản lý vai trò, tài khoản PRO, khóa tài khoản và xem biểu đồ giải của từng cuber',
      crumbs: [{ label: 'Người dùng & Hoạt động' }],
    };
  }
  if (pathname.startsWith('/admin/users/')) {
    return {
      title: 'Chi tiết hoạt động & Biểu đồ',
      subtitle: 'Phân tích lịch sử bấm giờ WCA, xu hướng tốc độ, tiến độ CFOP và nhật ký XP',
      crumbs: [
        { label: 'Người dùng & Hoạt động', href: '/admin/users' },
        { label: 'Chi tiết & Biểu đồ' },
      ],
    };
  }
  if (pathname.startsWith('/admin/curriculum')) {
    return {
      title: 'Giáo trình CFOP 3D',
      subtitle: 'Quản lý phần học, chương và bài tập tương tác Rubik 3D',
      crumbs: [{ label: 'Giáo trình CFOP' }],
    };
  }
  if (pathname.startsWith('/admin/content')) {
    return {
      title: 'Nội dung & Cửa hàng',
      subtitle: 'Quản lý thuật toán, vật phẩm cửa hàng, huy hiệu và nhiệm vụ ngày',
      crumbs: [{ label: 'Nội dung & Shop' }],
    };
  }
  return {
    title: 'Bảng Điều Khiển Quản Trị',
    subtitle: 'Quản lý người dùng, giáo trình CFOP 3D & nội dung CubiLingo',
    crumbs: [{ label: 'Quản trị' }],
  };
}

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

  const meta = getSectionMeta(pathname);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 pb-8">
      {/* Compact Breadcrumb & Section Header (mobile shows compact tabs, desktop avoids duplicating Sidebar) */}
      <div className="flex flex-col gap-3 border-b-2 border-duo-border pb-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-duo-text-muted"
        >
          <Link
            href="/admin"
            onClick={() => audioService.playSound('click')}
            className="inline-flex items-center gap-1.5 text-duo-gold transition-opacity hover:opacity-85"
          >
            <ShieldCheck className="size-3.5" />
            <span>Admin Console</span>
          </Link>
          {meta.crumbs.map((crumb) => (
            <span key={crumb.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className="size-3.5 text-duo-text-subtle" />
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  onClick={() => audioService.playSound('click')}
                  className="transition-colors hover:text-white"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-white">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div>
          <h1 className="font-display text-xl font-black tracking-tight text-white sm:text-2xl">
            {meta.title}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-duo-text-muted sm:text-sm">
            {meta.subtitle}
          </p>
        </div>

        {/* Compact Section Tabs on Mobile / Tablet Only */}
        <nav
          aria-label="Chuyển nhanh mục quản trị"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1.5 lg:hidden"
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
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 font-display text-[11px] font-extrabold tracking-wider uppercase transition-all focus-visible:outline-2 focus-visible:outline-duo-gold',
                  active
                    ? 'bg-duo-gold/15 text-duo-gold shadow-[0_2px_0_#a37300]'
                    : 'text-duo-text-muted hover:bg-white/5 hover:text-white'
                )}
              >
                <Icon className="size-3.5 shrink-0" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Active Admin Page */}
      <div>{children}</div>
    </div>
  );
}
