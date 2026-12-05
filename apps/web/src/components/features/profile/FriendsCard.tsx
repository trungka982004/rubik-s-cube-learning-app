'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { LEAGUE_TIER_META } from '@/components/features/leaderboard/league-meta';
import { Input } from '@/components/ui/input';
import { type FriendItem, useAddFriend } from '@/hooks/useProfile';
import { Clock, Flame, UserPlus, Users } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface FriendsCardProps {
  friends: FriendItem[];
  isLoading: boolean;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const WCA_ID_REGEX = /^\d{4}[A-Z]{4}\d{2}$/i;

export function FriendsCard({ friends, isLoading }: FriendsCardProps) {
  const [identifier, setIdentifier] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const addFriend = useAddFriend();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = identifier.trim();
    if (trimmed.length < 3) {
      setLocalError('Vui lòng nhập username (tối thiểu 3 ký tự), WCA ID hoặc User ID.');
      return;
    }
    setLocalError(null);

    const payload = UUID_REGEX.test(trimmed)
      ? { friendUserId: trimmed }
      : WCA_ID_REGEX.test(trimmed)
        ? { wcaId: trimmed.toUpperCase() }
        : { username: trimmed.replace(/^@/, '') };

    addFriend.mutate(payload, {
      onSuccess: () => {
        setIdentifier('');
      },
    });
  };

  return (
    <TactileCard accentTop="blue" className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Users className="size-5 text-duo-blue" />
          <h2 className="font-display text-base font-extrabold text-white">Bạn Bè Speedcuber</h2>
        </div>
        <span className="rounded-lg bg-duo-card-light px-2.5 py-0.5 text-xs font-extrabold text-duo-text-muted tabular-nums">
          {friends.length}
        </span>
      </div>

      {/* Add Friend Form */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <div className="flex gap-2">
          <Input
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (localError) setLocalError(null);
            }}
            placeholder="Nhập username, WCA ID hoặc User ID..."
            aria-label="Tìm bạn bè theo username, WCA ID hoặc User ID"
            className="h-10 text-xs"
          />
          <TactileButton
            type="submit"
            variant="blue"
            size="sm"
            disabled={addFriend.isPending}
            className="h-10 shrink-0 px-3"
          >
            <UserPlus className="size-4" />
            <span className="hidden sm:inline">Kết bạn</span>
          </TactileButton>
        </div>
        {localError && <p className="text-xs font-bold text-duo-red">{localError}</p>}
      </form>

      {/* Friends List */}
      {isLoading ? (
        <div className="space-y-2">
          {['f1', 'f2', 'f3'].map((k) => (
            <div key={k} className="h-12 animate-pulse rounded-2xl bg-duo-card-light" />
          ))}
        </div>
      ) : friends.length === 0 ? (
        <div className="rounded-2xl border border-duo-border bg-duo-bg/50 px-4 py-6 text-center">
          <p className="text-xs font-extrabold text-white">Chưa có bạn bè nào</p>
          <p className="mt-1 text-[11px] font-semibold text-duo-text-muted">
            Thêm bạn bè bằng tên người dùng hoặc mã WCA để cùng nhau thi đua chuỗi ngày!
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {friends.map((item) => {
            const tierMeta = LEAGUE_TIER_META[item.user.leagueTier];
            return (
              <div
                key={item.friendshipId}
                className="flex items-center gap-3 rounded-2xl border border-duo-border bg-duo-bg/50 px-3 py-2.5"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-duo-card-light-border bg-duo-card-light font-display text-xs font-extrabold text-white">
                  {item.user.username.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-extrabold text-white">
                      {item.user.username}
                    </span>
                    <span className="text-xs" title={tierMeta.nameVi}>
                      {tierMeta.emoji}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-0.5 text-duo-orange">
                      <Flame className="size-3 fill-current" />
                      {item.user.streak} ngày
                    </span>
                    {item.status === 'PENDING' && (
                      <span className="inline-flex items-center gap-0.5 text-duo-text-muted">
                        <Clock className="size-3" />
                        {item.direction === 'outgoing' ? 'Đã gửi' : 'Chờ duyệt'}
                      </span>
                    )}
                  </div>
                </div>

                <span className="font-display text-xs font-extrabold text-duo-gold tabular-nums">
                  {item.user.totalXP.toLocaleString('vi-VN')} KN
                </span>
              </div>
            );
          })}
        </div>
      )}
    </TactileCard>
  );
}
