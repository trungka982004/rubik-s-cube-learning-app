'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { DeletionRequestDialog } from '@/components/features/admin/DeletionRequestDialog';
import { DeletionRequestsQueueCard } from '@/components/features/admin/DeletionRequestsQueueCard';
import { UserGrantDialog } from '@/components/features/admin/UserGrantDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  type AdminUserItem,
  useAdminUpdateUserRole,
  useAdminUpdateUserStatus,
  useAdminUsers,
} from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@cubilingo/shared';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Gem,
  Heart,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserX,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

type RoleFilter = 'ALL' | UserRole;
type BooleanFilter = 'ALL' | 'TRUE' | 'FALSE';

interface PendingAction {
  type: 'ROLE' | 'BAN';
  user: AdminUserItem;
  nextValue: UserRole | boolean;
}

const PAGE_SIZE = 20;

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [proFilter, setProFilter] = useState<BooleanFilter>('ALL');
  const [banFilter, setBanFilter] = useState<BooleanFilter>('ALL');
  const [page, setPage] = useState(0);

  const [grantTarget, setGrantTarget] = useState<AdminUserItem | null>(null);
  const [deletionTarget, setDeletionTarget] = useState<AdminUserItem | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  const usersQuery = useAdminUsers({
    search: search.trim() || undefined,
    role: roleFilter === 'ALL' ? undefined : roleFilter,
    isPro: proFilter === 'ALL' ? undefined : proFilter === 'TRUE',
    isBanned: banFilter === 'ALL' ? undefined : banFilter === 'TRUE',
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
  });

  const updateRoleMutation = useAdminUpdateUserRole();
  const updateStatusMutation = useAdminUpdateUserStatus();

  const items = usersQuery.data?.items ?? [];
  const total = usersQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { type, user, nextValue } = pendingAction;
    setPendingAction(null);

    if (type === 'ROLE') {
      await updateRoleMutation.mutateAsync({
        id: user.id,
        dto: { role: nextValue as UserRole },
      });
    } else {
      await updateStatusMutation.mutateAsync({
        id: user.id,
        dto: { isBanned: nextValue as boolean },
      });
    }
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex flex-col gap-5">
        {/* Filters Bar */}
        <TactileCard className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-duo-text-subtle" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(0);
                }}
                placeholder="Tìm theo username hoặc email..."
                className="pl-10"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Lọc vai trò"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as RoleFilter);
                  setPage(0);
                }}
                className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              >
                <option value="ALL">Vai trò: Tất cả</option>
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Lọc trạng thái PRO"
                value={proFilter}
                onChange={(e) => {
                  setProFilter(e.target.value as BooleanFilter);
                  setPage(0);
                }}
                className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              >
                <option value="ALL">PRO: Tất cả</option>
                <option value="TRUE">Chỉ PRO</option>
                <option value="FALSE">Chưa PRO</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Lọc trạng thái khóa"
                value={banFilter}
                onChange={(e) => {
                  setBanFilter(e.target.value as BooleanFilter);
                  setPage(0);
                }}
                className="h-12 w-full rounded-2xl border-2 border-duo-card-light-border bg-duo-bg px-3.5 text-sm font-bold text-white outline-none focus:border-duo-blue"
              >
                <option value="ALL">Trạng thái: Tất cả</option>
                <option value="FALSE">Đang hoạt động</option>
                <option value="TRUE">Đã bị khóa</option>
              </select>
            </div>
          </div>
        </TactileCard>

        {/* Users Table */}
        <TactileCard className="p-0">
          <div className="flex items-center justify-between border-b-2 border-duo-border px-5 py-4">
            <div>
              <h2 className="font-display text-base font-black text-white">Danh sách người dùng</h2>
              <p className="text-xs font-semibold text-duo-text-muted">
                Tổng cộng {total.toLocaleString('vi-VN')} tài khoản phù hợp
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-duo-border bg-duo-bg/50 font-display text-[11px] font-black tracking-wider text-duo-text-muted uppercase">
                  <th className="px-5 py-3">Người dùng</th>
                  <th className="px-4 py-3">Cấp / XP</th>
                  <th className="px-4 py-3">Tài nguyên</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3 text-center">PRO</th>
                  <th className="px-4 py-3 text-center">Khóa</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-duo-border">
                {usersQuery.isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm font-semibold text-duo-text-muted"
                    >
                      Đang tải danh sách người dùng...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm font-semibold text-duo-text-muted"
                    >
                      Không tìm thấy người dùng nào khớp bộ lọc.
                    </td>
                  </tr>
                ) : (
                  items.map((row) => {
                    const isSelf = row.id === currentUser?.id;
                    const xpValue = row.totalXp ?? row.totalXP ?? 0;

                    return (
                      <tr
                        key={row.id}
                        className="transition-colors hover:bg-white/3 data-[banned=true]:bg-duo-red/5"
                        data-banned={row.isBanned}
                      >
                        {/* User identity */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-duo-blue/40 bg-duo-blue/15 font-display text-sm font-black text-duo-blue">
                              {row.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <Link
                                  href={`/admin/users/${row.id}`}
                                  className="truncate font-display font-extrabold text-white transition-colors hover:text-duo-blue hover:underline"
                                >
                                  {row.username}
                                </Link>
                                {isSelf && (
                                  <span className="rounded-md border border-duo-green/40 bg-duo-green/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-green">
                                    BẠN
                                  </span>
                                )}
                                {row.isBanned && (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-duo-red/40 bg-duo-red/15 px-1.5 py-0.5 font-display text-[10px] font-black text-duo-red">
                                    <UserX className="size-3" />
                                    KHÓA
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs font-semibold text-duo-text-muted">
                                {row.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Level / XP */}
                        <td className="px-4 py-3.5">
                          <p className="font-display font-extrabold text-white">Cấp {row.level}</p>
                          <p className="text-xs font-bold text-duo-gold tabular-nums">
                            {xpValue.toLocaleString('vi-VN')} XP
                          </p>
                        </td>

                        {/* Gems / Hearts */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
                            <span className="inline-flex items-center gap-1 text-duo-blue">
                              <Gem className="size-3.5" />
                              {row.gems.toLocaleString('vi-VN')}
                            </span>
                            <span className="inline-flex items-center gap-1 text-duo-red">
                              <Heart className="size-3.5" />
                              {row.hearts}/5
                            </span>
                          </div>
                        </td>

                        {/* Role toggle */}
                        <td className="px-4 py-3.5">
                          {isSelf ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border-2 border-duo-gold/40 bg-duo-gold/15 px-2.5 py-1 font-display text-xs font-black text-duo-gold opacity-75">
                                  <ShieldCheck className="size-3.5" />
                                  ADMIN
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                Không thể tự hạ quyền hoặc tự khóa tài khoản
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAction({
                                  type: 'ROLE',
                                  user: row,
                                  nextValue: row.role === 'ADMIN' ? 'USER' : 'ADMIN',
                                })
                              }
                              className={
                                row.role === 'ADMIN'
                                  ? 'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-duo-gold/50 bg-duo-gold/15 px-2.5 py-1 font-display text-xs font-black text-duo-gold transition-colors hover:bg-duo-gold/25'
                                  : 'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-duo-card-light-border bg-duo-card-light px-2.5 py-1 font-display text-xs font-extrabold text-duo-text-muted transition-colors hover:border-duo-blue/50 hover:text-white'
                              }
                            >
                              {row.role === 'ADMIN' ? (
                                <ShieldCheck className="size-3.5" />
                              ) : (
                                <Shield className="size-3.5" />
                              )}
                              {row.role}
                            </button>
                          )}
                        </td>

                        {/* PRO Switch */}
                        <td className="px-4 py-3.5 text-center">
                          <div className="inline-flex items-center justify-center gap-1.5">
                            <Switch
                              aria-label={`Bật/tắt PRO cho ${row.username}`}
                              checked={row.isPro}
                              disabled={updateStatusMutation.isPending}
                              onCheckedChange={(checked) =>
                                updateStatusMutation.mutate({
                                  id: row.id,
                                  dto: { isPro: checked },
                                })
                              }
                            />
                            {row.isPro && <Crown className="size-3.5 text-duo-gold" />}
                          </div>
                        </td>

                        {/* Ban Switch */}
                        <td className="px-4 py-3.5 text-center">
                          {isSelf ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-flex">
                                  <Switch
                                    aria-label="Không thể tự khóa tài khoản"
                                    checked={false}
                                    disabled
                                  />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent>
                                Không thể tự hạ quyền hoặc tự khóa tài khoản
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <Switch
                              aria-label={`Khóa/mở khóa tài khoản ${row.username}`}
                              checked={row.isBanned}
                              disabled={updateStatusMutation.isPending}
                              onCheckedChange={(checked) =>
                                setPendingAction({
                                  type: 'BAN',
                                  user: row,
                                  nextValue: checked,
                                })
                              }
                            />
                          )}
                        </td>

                        {/* Activity Details + Grant Resources Actions */}
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <TactileButton variant="blue" size="sm" asChild>
                              <Link href={`/admin/users/${row.id}`}>
                                <BarChart3 className="size-3.5" />
                                Chi tiết &amp; Biểu đồ
                              </Link>
                            </TactileButton>
                            <TactileButton
                              variant="neutral"
                              size="sm"
                              onClick={() => setGrantTarget(row)}
                            >
                              <Coins className="size-3.5 text-duo-gold" />
                              Cộng/Trừ
                            </TactileButton>
                            {!isSelf && (
                              <TactileButton
                                variant="red"
                                size="sm"
                                onClick={() => setDeletionTarget(row)}
                              >
                                <Trash2 className="size-3.5" />
                                Yêu cầu xóa
                              </TactileButton>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t-2 border-duo-border px-5 py-3">
              <p className="text-xs font-bold text-duo-text-muted">
                Trang {page + 1} / {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <TactileButton
                  variant="neutral"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft className="size-4" />
                  Trước
                </TactileButton>
                <TactileButton
                  variant="neutral"
                  size="sm"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Sau
                  <ChevronRight className="size-4" />
                </TactileButton>
              </div>
            </div>
          )}
        </TactileCard>

        {/* Deletion Requests Audit Queue */}
        <DeletionRequestsQueueCard />

        {/* Deletion Request Dialog */}
        <DeletionRequestDialog
          user={deletionTarget}
          open={Boolean(deletionTarget)}
          onOpenChange={(open) => {
            if (!open) setDeletionTarget(null);
          }}
        />

        {/* Grant XP/Gems/Hearts Dialog */}
        <UserGrantDialog
          user={grantTarget}
          open={Boolean(grantTarget)}
          onOpenChange={(open) => {
            if (!open) setGrantTarget(null);
          }}
        />

        {/* Role / Ban Confirmation AlertDialog */}
        <AlertDialog
          open={Boolean(pendingAction)}
          onOpenChange={(open) => {
            if (!open) setPendingAction(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {pendingAction?.type === 'ROLE'
                  ? 'Xác nhận thay đổi vai trò?'
                  : pendingAction?.nextValue
                    ? 'Xác nhận khóa tài khoản?'
                    : 'Xác nhận mở khóa tài khoản?'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {pendingAction?.type === 'ROLE' ? (
                  <>
                    Bạn sắp đổi vai trò của{' '}
                    <span className="font-bold text-white">{pendingAction.user.username}</span> sang{' '}
                    <span className="font-bold text-duo-gold">
                      {String(pendingAction.nextValue)}
                    </span>
                    . Thay đổi có hiệu lực ngay lập tức.
                  </>
                ) : pendingAction?.nextValue ? (
                  <>
                    Tài khoản{' '}
                    <span className="font-bold text-white">{pendingAction?.user.username}</span> sẽ
                    bị đăng xuất toàn bộ phiên hiện tại và không thể đăng nhập cho đến khi được mở
                    khóa.
                  </>
                ) : (
                  <>
                    Mở khóa tài khoản{' '}
                    <span className="font-bold text-white">{pendingAction?.user.username}</span> để
                    người dùng có thể đăng nhập lại.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy bỏ</AlertDialogCancel>
              <AlertDialogAction onClick={() => void handleConfirmAction()}>
                Xác nhận
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
