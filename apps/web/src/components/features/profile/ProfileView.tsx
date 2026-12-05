'use client';

import { MascotAvatar } from '@/components/cubilingo/MascotAvatar';
import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { LEAGUE_TIER_META } from '@/components/features/leaderboard/league-meta';
import { useAuth } from '@/hooks/useAuth';
import { useAchievements, useDailyQuests } from '@/hooks/useGamification';
import { useFriends, useProfileMe, useProfileStats } from '@/hooks/useProfile';
import { cn } from '@/lib/utils';
import { ArrowRight, Award, Calendar, Edit3, Flame, ShieldCheck, Trophy, Zap } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DailyQuestsCard } from './DailyQuestsCard';
import { EditProfileDialog } from './EditProfileDialog';
import { FriendsCard } from './FriendsCard';

function formatJoinDate(iso: string | undefined): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function ProfileView() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [editOpen, setEditOpen] = useState(false);

  const profileQuery = useProfileMe(isAuthenticated);
  const statsQuery = useProfileStats(isAuthenticated);
  const achievementsQuery = useAchievements(isAuthenticated);
  const dailyQuestsQuery = useDailyQuests(isAuthenticated);
  const friendsQuery = useFriends(isAuthenticated);

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="mx-auto w-full max-w-[1240px]">
        <TactileCard className="flex flex-col items-center gap-5 py-16 text-center">
          <MascotAvatar variant="super" size={120} />
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-extrabold text-white">
              Đăng nhập để xem Hồ Sơ Cuber
            </h1>
            <p className="max-w-md text-sm font-semibold text-duo-text-muted">
              Quản lý mã WCA, huy hiệu thành tích, nhiệm vụ hàng ngày và kết nối với bạn bè
              Speedcuber.
            </p>
          </div>
          <TactileButton asChild variant="green" size="lg">
            <Link href="/login">Đăng nhập ngay</Link>
          </TactileButton>
        </TactileCard>
      </div>
    );
  }

  const profile = profileQuery.data;
  const stats = statsQuery.data;
  const leagueTier = profile?.leagueTier ?? stats?.leagueTier ?? 'BRONZE';
  const tierMeta = LEAGUE_TIER_META[leagueTier];

  const achievements = achievementsQuery.data?.items ?? [];
  const unlockedAchievements =
    achievementsQuery.data?.unlockedCount ?? stats?.achievementsUnlocked ?? 0;
  const totalAchievements = achievementsQuery.data?.totalCount ?? stats?.totalAchievements ?? 0;
  const badgePct =
    totalAchievements > 0 ? Math.round((unlockedAchievements / totalAchievements) * 100) : 0;

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6">
      {/* Profile Hero */}
      {profileQuery.isLoading || !profile ? (
        <div className="h-44 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card" />
      ) : (
        <TactileCard accentTop="green" className="space-y-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="relative size-20 shrink-0">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`Ảnh đại diện của ${profile.username}`}
                  className="size-20 rounded-full border-3 border-duo-green-light object-cover"
                />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-full border-3 border-duo-green-light bg-duo-green font-display text-3xl font-extrabold text-white">
                  {profile.username.charAt(0).toUpperCase()}
                </div>
              )}
              <span
                aria-hidden="true"
                className="absolute right-0.5 bottom-0.5 size-4 rounded-full border-3 border-duo-card bg-duo-green"
              />
            </div>

            {/* Identity */}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="truncate font-display text-2xl font-extrabold tracking-tight text-white">
                  {profile.username}
                </h1>
                {profile.isPro && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-duo-gold bg-duo-gold/20 px-2 py-0.5 font-display text-[10px] font-extrabold uppercase tracking-wider text-duo-gold">
                    PRO
                  </span>
                )}
                {profile.wcaId && (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-duo-blue/50 bg-duo-blue/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-duo-blue">
                    <ShieldCheck className="size-3.5" />
                    WCA: {profile.wcaId}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-duo-text-muted">
                <span className="text-duo-blue">@{profile.username}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3.5" />
                  Gia nhập {formatJoinDate(profile.createdAt)}
                </span>
                <span>•</span>
                <span className="text-duo-gold">Cấp {profile.level}</span>
              </div>

              {profile.bio && (
                <p className="max-w-2xl pt-0.5 text-sm font-semibold text-duo-text-body">
                  {profile.bio}
                </p>
              )}
            </div>

            {/* Edit Button */}
            <TactileButton
              variant="neutral"
              size="md"
              className="self-start sm:self-center"
              onClick={() => setEditOpen(true)}
            >
              <Edit3 className="size-4" />
              Chỉnh sửa hồ sơ
            </TactileButton>
          </div>

          {/* Level XP Progress Bar */}
          <div className="space-y-1.5 rounded-2xl border border-duo-border bg-duo-bg/60 p-3.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-white">
                Tiến độ Cấp {profile.levelProgress.level} → Cấp {profile.levelProgress.level + 1}
              </span>
              <span className="text-duo-green tabular-nums">
                {profile.levelProgress.currentLevelXP}/{profile.levelProgress.xpPerLevel} KN (còn{' '}
                {profile.levelProgress.xpToNextLevel} KN)
              </span>
            </div>
            <ProgressCandyBar
              value={profile.levelProgress.percentage}
              max={100}
              color="green"
              size="sm"
              label="Tiến độ lên cấp"
            />
          </div>
        </TactileCard>
      )}

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TactileCard accentTop="orange" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
              Chuỗi Hiện Tại
            </span>
            <Flame className="size-4 fill-duo-orange text-duo-orange" />
          </div>
          <div className="font-display text-2xl font-extrabold text-duo-orange tabular-nums">
            {stats?.currentStreak ?? profile?.streak ?? 0} Ngày
          </div>
          <p className="text-xs font-bold text-duo-text-muted">
            Kỷ lục dài nhất: {stats?.longestStreak ?? profile?.longestStreak ?? 0} ngày
          </p>
        </TactileCard>

        <TactileCard accentTop="gold" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
              Tổng Điểm KN
            </span>
            <Zap className="size-4 fill-duo-gold text-duo-gold" />
          </div>
          <div className="font-display text-2xl font-extrabold text-duo-gold tabular-nums">
            {(stats?.totalXP ?? profile?.totalXP ?? 0).toLocaleString('vi-VN')} KN
          </div>
          <p className="text-xs font-bold text-duo-text-muted">
            {stats?.lessonsCompleted ?? 0}/{stats?.totalLessons ?? 0} bài học •{' '}
            {stats?.solvesCount ?? 0} lượt giải
          </p>
        </TactileCard>

        <TactileCard accentTop="blue" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
              Giải Đấu
            </span>
            <span className="text-base" aria-hidden="true">
              {tierMeta.emoji}
            </span>
          </div>
          <div className={cn('font-display text-2xl font-extrabold', tierMeta.textClass)}>
            {tierMeta.shortName}
          </div>
          <p className="text-xs font-bold text-duo-text-muted">{tierMeta.nameVi}</p>
        </TactileCard>

        <TactileCard accentTop="purple" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
              Huy Hiệu
            </span>
            <Award className="size-4 text-duo-purple-light" />
          </div>
          <div className="font-display text-2xl font-extrabold text-duo-purple-light tabular-nums">
            {unlockedAchievements}/{totalAchievements}
          </div>
          <p className="text-xs font-bold text-duo-text-muted">Hoàn thành {badgePct}% Tủ Cúp</p>
        </TactileCard>
      </div>

      {/* 2-Column Layout: Badges Showcase + Right Rail (Daily Quests & Friends) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Main Column: Unified Badges Showcase */}
        <div className="lg:col-span-8">
          <TactileCard className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Huy Hiệu &amp; Thành Tích
                </h2>
                <p className="text-xs font-semibold text-duo-text-muted">
                  Đã mở khóa {unlockedAchievements} / {totalAchievements} huy hiệu danh giá
                </p>
              </div>
              <Link
                href="/achievements"
                className="inline-flex items-center gap-1.5 rounded-xl border border-duo-green/40 bg-duo-green/15 px-3 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-duo-green transition-colors hover:bg-duo-green/25"
              >
                <Trophy className="size-3.5" />
                Xem tất cả
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            {achievementsQuery.isLoading ? (
              <div className="space-y-3">
                {['b1', 'b2', 'b3', 'b4'].map((k) => (
                  <div key={k} className="h-20 animate-pulse rounded-2xl bg-duo-card-light" />
                ))}
              </div>
            ) : achievements.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-duo-text-muted">
                Chưa có dữ liệu huy hiệu.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {achievements.slice(0, 6).map((badge) => (
                  <div
                    key={badge.id}
                    className={cn(
                      'flex items-center gap-3.5 rounded-2xl border-2 p-3.5 transition-colors',
                      badge.unlocked
                        ? 'border-duo-gold/40 bg-duo-bg/70'
                        : 'border-duo-border bg-duo-bg/40 opacity-75'
                    )}
                  >
                    <div
                      className="flex size-12 shrink-0 items-center justify-center rounded-2xl border text-2xl"
                      style={{
                        backgroundColor: `${badge.color || '#FFC800'}20`,
                        borderColor: badge.unlocked ? badge.color || '#FFC800' : '#2a3f4f',
                      }}
                    >
                      <span aria-hidden="true">{badge.icon}</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-sm font-extrabold text-white">
                          {badge.title}
                        </h3>
                        <span className="shrink-0 text-[11px] font-extrabold text-duo-gold tabular-nums">
                          {badge.progress}/{badge.target}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-xs font-semibold text-duo-text-muted">
                        {badge.description}
                      </p>
                      <ProgressCandyBar
                        value={badge.percentage}
                        max={100}
                        color={badge.unlocked ? 'gold' : 'blue'}
                        size="sm"
                        label={`Tiến độ ${badge.title}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TactileCard>
        </div>

        {/* Right Rail: Daily Quests + Friends */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
          <DailyQuestsCard
            quests={dailyQuestsQuery.data?.quests ?? []}
            isLoading={dailyQuestsQuery.isLoading}
          />
          <FriendsCard
            friends={friendsQuery.data?.friends ?? []}
            isLoading={friendsQuery.isLoading}
          />
        </aside>
      </div>

      {/* Edit Profile Radix Dialog */}
      {profile && (
        <EditProfileDialog open={editOpen} onOpenChange={setEditOpen} profile={profile} />
      )}
    </div>
  );
}
