'use client';

import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useShopItems } from '@/hooks/useGamification';
import {
  useGlobalLeaderboard,
  useMyLeaderboardRank,
  useWeeklyLeaderboard,
} from '@/hooks/useLeaderboard';
import { cn } from '@/lib/utils';
import {
  Clock,
  Crown,
  Flame,
  Gem,
  Globe,
  Heart,
  ScrollText,
  Shield,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { Fragment, useEffect, useState } from 'react';
import { GemShopPanel } from './GemShopPanel';
import { LEAGUE_TIER_META, LEAGUE_TIER_ORDER, formatCountdownVi } from './league-meta';

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-xl">🥇</span>;
  if (rank === 2) return <span className="text-xl">🥈</span>;
  if (rank === 3) return <span className="text-xl">🥉</span>;
  return (
    <span className="font-display text-sm font-extrabold text-duo-text-muted tabular-nums">
      {rank}
    </span>
  );
}

export function LeaderboardView() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [boardScope, setBoardScope] = useState<'weekly' | 'global'>('weekly');
  const [liveSeconds, setLiveSeconds] = useState<number | null>(null);

  const weeklyQuery = useWeeklyLeaderboard(isAuthenticated);
  const globalQuery = useGlobalLeaderboard(50, 0, true);
  const myRankQuery = useMyLeaderboardRank(isAuthenticated);
  const shopQuery = useShopItems(isAuthenticated);

  useEffect(() => {
    if (weeklyQuery.data?.secondsRemaining !== undefined) {
      setLiveSeconds(weeklyQuery.data.secondsRemaining);
    }
  }, [weeklyQuery.data?.secondsRemaining]);

  useEffect(() => {
    if (liveSeconds === null || liveSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLiveSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [liveSeconds]);

  const effectiveScope = isAuthenticated ? boardScope : 'global';
  const currentTier = weeklyQuery.data?.leagueTier ?? myRankQuery.data?.leagueTier ?? 'BRONZE';
  const tierMeta = LEAGUE_TIER_META[currentTier];
  const gems = shopQuery.data?.gems ?? user?.gems ?? 0;
  const hearts = shopQuery.data?.hearts ?? user?.hearts ?? 5;
  const streakFreezes = shopQuery.data?.streakFreezes ?? 0;

  const weeklyRankings = weeklyQuery.data?.rankings ?? [];
  const firstDemoteRank = weeklyRankings.find((r) => r.zone === 'demote')?.rank ?? null;
  const firstStayRank =
    weeklyQuery.data && weeklyQuery.data.promoteTopN > 0
      ? (weeklyRankings.find((r) => r.zone === 'stay')?.rank ?? null)
      : null;

  const myWeeklyRanking = weeklyQuery.data?.myRanking ?? null;

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6">
      {/* League Header Banner */}
      <TactileCard accentTop="blue" className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div
          className={cn(
            'flex size-20 shrink-0 items-center justify-center rounded-3xl border-2 bg-duo-card-light text-4xl',
            tierMeta.borderClass
          )}
        >
          <span aria-hidden="true">{tierMeta.emoji}</span>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={cn(
                'inline-flex items-center rounded-xl border px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider',
                tierMeta.badgeClass
              )}
            >
              {tierMeta.nameVi}
            </span>
            {liveSeconds !== null && isAuthenticated && (
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-duo-gold">
                <Clock className="size-3.5" />
                Kết thúc trong {formatCountdownVi(liveSeconds)}
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Bảng Xếp Hạng &amp; Cửa Hàng Đá Quý
          </h1>
          <p className="text-sm font-semibold text-duo-text-muted">
            Top 10 Cuber mỗi tuần sẽ thăng hạng giải đấu cao hơn. Top 3 nhận thưởng Rương Đá Quý lên
            đến 150 💎!
          </p>
        </div>

        {/* Tier Ladder Mini Indicators */}
        <div className="hidden items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-bg/70 p-2 md:flex">
          {LEAGUE_TIER_ORDER.map((tier) => {
            const meta = LEAGUE_TIER_META[tier];
            const isCurrent = tier === currentTier;
            return (
              <div
                key={tier}
                title={meta.nameVi}
                className={cn(
                  'flex size-10 items-center justify-center rounded-xl border-2 text-lg transition-all',
                  isCurrent
                    ? cn('scale-105 bg-duo-card-light', meta.borderClass)
                    : 'border-transparent opacity-45'
                )}
              >
                {meta.emoji}
              </div>
            );
          })}
        </div>
      </TactileCard>

      {/* Radix Tabs: Bảng Xếp Hạng vs Cửa Hàng Đá Quý */}
      <Tabs defaultValue="leaderboard" className="w-full">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="leaderboard" className="flex-1 sm:flex-initial">
              <Trophy className="size-4" />
              Bảng Xếp Hạng
            </TabsTrigger>
            <TabsTrigger value="shop" className="flex-1 sm:flex-initial">
              <ShoppingBag className="size-4" />
              Cửa Hàng Đá Quý ({gems.toLocaleString('vi-VN')} 💎)
            </TabsTrigger>
          </TabsList>
        </div>

        {/* 2-Column Layout */}
        <div className="mt-5 grid items-start gap-6 lg:grid-cols-12">
          {/* Main Column */}
          <div className="lg:col-span-8">
            <TabsContent value="leaderboard" className="mt-0 space-y-4">
              {/* Sub-toggle: Weekly League vs Global XP */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-duo-border bg-duo-card p-1">
                  <button
                    type="button"
                    disabled={!isAuthenticated}
                    onClick={() => setBoardScope('weekly')}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider transition-all disabled:cursor-not-allowed disabled:opacity-45',
                      effectiveScope === 'weekly'
                        ? 'bg-duo-green/20 text-duo-green'
                        : 'text-duo-text-muted hover:text-white'
                    )}
                  >
                    <Crown className="size-3.5" />
                    Giải Đấu Tuần
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardScope('global')}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider transition-all',
                      effectiveScope === 'global'
                        ? 'bg-duo-blue/20 text-duo-blue'
                        : 'text-duo-text-muted hover:text-white'
                    )}
                  >
                    <Globe className="size-3.5" />
                    Toàn Cầu (Tổng KN)
                  </button>
                </div>

                {!isAuthenticated && !authLoading && (
                  <Link
                    href="/login"
                    className="text-xs font-extrabold text-duo-blue hover:underline"
                  >
                    Đăng nhập để tham gia Giải Đấu Tuần →
                  </Link>
                )}
              </div>

              {/* Weekly Cohort List */}
              {effectiveScope === 'weekly' ? (
                <TactileCard className="p-3 sm:p-4">
                  {weeklyQuery.isLoading ? (
                    <div className="space-y-2.5 p-2">
                      {['r1', 'r2', 'r3', 'r4', 'r5', 'r6'].map((k) => (
                        <div key={k} className="h-14 animate-pulse rounded-2xl bg-duo-card-light" />
                      ))}
                    </div>
                  ) : weeklyRankings.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="font-display text-base font-extrabold text-white">
                        Chưa có tuyển thủ nào trong bảng tuần này
                      </p>
                      <p className="mt-1 text-sm font-semibold text-duo-text-muted">
                        Hoàn thành một bài học hoặc lượt giải để dẫn đầu bảng!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {(weeklyQuery.data?.promoteTopN ?? 0) > 0 && (
                        <div className="mb-2 flex items-center gap-2 rounded-xl bg-duo-green/15 px-3.5 py-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-green">
                          <TrendingUp className="size-4" />
                          Khu vực Thăng hạng (Top {weeklyQuery.data?.promoteTopN})
                        </div>
                      )}

                      {weeklyRankings.map((player) => (
                        <Fragment key={player.userId}>
                          {firstStayRank === player.rank && (
                            <div className="my-2 flex items-center gap-2 rounded-xl bg-duo-card-light/80 px-3.5 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                              Khu vực An toàn (Giữ hạng)
                            </div>
                          )}
                          {firstDemoteRank === player.rank && (
                            <div className="my-2 flex items-center gap-2 rounded-xl bg-duo-red/15 px-3.5 py-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-duo-red">
                              <TrendingDown className="size-4" />
                              Khu vực Nguy hiểm Xuống hạng
                            </div>
                          )}

                          <div
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 transition-colors',
                              player.isCurrentUser
                                ? 'border-duo-green/60 bg-duo-green/12 shadow-[0_3px_0_#46a302]'
                                : 'border-transparent hover:bg-duo-card-light/60'
                            )}
                          >
                            <div className="flex w-8 shrink-0 items-center justify-center">
                              <RankMedal rank={player.rank} />
                            </div>

                            <div
                              className={cn(
                                'flex size-10 shrink-0 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold text-white',
                                player.isCurrentUser
                                  ? 'border-duo-green-light bg-duo-green'
                                  : 'border-duo-border bg-duo-card-light'
                              )}
                            >
                              {player.username.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    'truncate text-sm font-extrabold',
                                    player.isCurrentUser ? 'text-duo-green' : 'text-white'
                                  )}
                                >
                                  {player.username}
                                  {player.isCurrentUser ? ' (Bạn)' : ''}
                                </span>
                                <span className="rounded-md bg-duo-card-light px-1.5 py-0.5 text-[10px] font-extrabold text-duo-text-muted">
                                  Lv.{player.level}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-3 text-xs font-bold">
                                <span className="inline-flex items-center gap-1 text-duo-orange">
                                  <Flame className="size-3.5 fill-current" />
                                  {player.streak} ngày
                                </span>
                                {player.zone === 'promote' && (
                                  <span className="text-[11px] font-extrabold text-duo-green">
                                    ↑ Thăng hạng
                                  </span>
                                )}
                                {player.zone === 'demote' && (
                                  <span className="text-[11px] font-extrabold text-duo-red">
                                    ↓ Nguy hiểm
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-right">
                              <span
                                className={cn(
                                  'font-display text-sm font-extrabold tabular-nums',
                                  player.isCurrentUser ? 'text-duo-green' : 'text-duo-gold'
                                )}
                              >
                                {player.weeklyXP.toLocaleString('vi-VN')} KN
                              </span>
                            </div>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  )}
                </TactileCard>
              ) : (
                /* Global All-Time XP Leaderboard */
                <TactileCard className="p-3 sm:p-4">
                  <div className="mb-3 flex items-center justify-between px-2">
                    <span className="font-display text-xs font-extrabold uppercase tracking-wider text-duo-blue">
                      Top Speedcuber Toàn Cầu
                    </span>
                    <span className="text-xs font-bold text-duo-text-muted">
                      {(globalQuery.data?.totalUsers ?? 0).toLocaleString('vi-VN')} thành viên
                    </span>
                  </div>

                  {globalQuery.isLoading ? (
                    <div className="space-y-2.5 p-2">
                      {['g1', 'g2', 'g3', 'g4', 'g5'].map((k) => (
                        <div key={k} className="h-14 animate-pulse rounded-2xl bg-duo-card-light" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {(globalQuery.data?.rankings ?? []).map((player) => {
                        const pTier = LEAGUE_TIER_META[player.leagueTier];
                        return (
                          <div
                            key={player.userId}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 transition-colors',
                              player.isCurrentUser
                                ? 'border-duo-blue/60 bg-duo-blue/12 shadow-[0_3px_0_#1899d6]'
                                : 'border-transparent hover:bg-duo-card-light/60'
                            )}
                          >
                            <div className="flex w-8 shrink-0 items-center justify-center">
                              <RankMedal rank={player.rank} />
                            </div>
                            <div
                              className={cn(
                                'flex size-10 shrink-0 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold text-white',
                                player.isCurrentUser
                                  ? 'border-duo-blue bg-duo-blue'
                                  : 'border-duo-border bg-duo-card-light'
                              )}
                            >
                              {player.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    'truncate text-sm font-extrabold',
                                    player.isCurrentUser ? 'text-duo-blue' : 'text-white'
                                  )}
                                >
                                  {player.username}
                                  {player.isCurrentUser ? ' (Bạn)' : ''}
                                </span>
                                <span className="text-xs" title={pTier.nameVi}>
                                  {pTier.emoji}
                                </span>
                              </div>
                              <div className="mt-0.5 flex items-center gap-3 text-xs font-bold text-duo-text-muted">
                                <span>Cấp {player.level}</span>
                                <span className="inline-flex items-center gap-1 text-duo-orange">
                                  <Flame className="size-3.5 fill-current" />
                                  {player.streak} ngày
                                </span>
                              </div>
                            </div>
                            <span className="font-display text-sm font-extrabold text-duo-gold tabular-nums">
                              {player.totalXP.toLocaleString('vi-VN')} KN
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TactileCard>
              )}
            </TabsContent>

            <TabsContent value="shop" className="mt-0">
              <GemShopPanel
                data={shopQuery.data}
                isLoading={shopQuery.isLoading}
                isAuthenticated={isAuthenticated}
              />
            </TabsContent>
          </div>

          {/* Right Rail (Sticky on lg+) */}
          <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-4">
            {/* Current Rank Card */}
            <TactileCard accentTop="gold" className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Trophy className="size-5 text-duo-gold" />
                <h2 className="font-display text-base font-extrabold text-white">Hạng Của Bạn</h2>
              </div>

              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="font-display text-4xl font-extrabold text-duo-gold tabular-nums">
                      #{myWeeklyRanking?.rank ?? myRankQuery.data?.weeklyRank ?? '—'}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-extrabold text-duo-green">
                        {myWeeklyRanking?.zone === 'promote'
                          ? 'Đang ở Khu vực Thăng hạng! 🚀'
                          : myWeeklyRanking?.zone === 'demote'
                            ? 'Cẩn thận! Đang ở vùng xuống hạng'
                            : `${tierMeta.nameVi} • Toàn cầu #${myRankQuery.data?.globalRank ?? '—'}`}
                      </p>
                      <p className="text-xs font-bold text-duo-text-muted">
                        Tuần này: {(myRankQuery.data?.weeklyXP ?? 0).toLocaleString('vi-VN')} KN •
                        Tổng:{' '}
                        {(myRankQuery.data?.totalXP ?? user?.totalXP ?? 0).toLocaleString('vi-VN')}{' '}
                        KN
                      </p>
                    </div>
                  </div>
                  <TactileButton asChild variant="blue" size="md" fullWidth>
                    <Link href="/learn">Học để giữ hạng (+KN)</Link>
                  </TactileButton>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-duo-text-muted">
                    Đăng nhập để ghi danh vào Giải Đấu Tuần và đua top cùng cộng đồng CubiLingo.
                  </p>
                  <TactileButton asChild variant="green" size="md" fullWidth>
                    <Link href="/login">Đăng nhập ngay</Link>
                  </TactileButton>
                </div>
              )}
            </TactileCard>

            {/* Gem Vault Card */}
            <TactileCard accentTop="blue" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <Gem className="size-5 fill-duo-blue text-duo-blue" />
                <h2 className="font-display text-base font-extrabold text-white">Kho Báu Đá Quý</h2>
              </div>
              <div className="font-display text-3xl font-extrabold text-duo-blue tabular-nums">
                {gems.toLocaleString('vi-VN')} <span className="text-base">Đá Quý</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="flex items-center gap-2 rounded-2xl border border-duo-border bg-duo-bg/70 px-3 py-2">
                  <Heart className="size-4 fill-duo-red text-duo-red" />
                  <span className="text-xs font-extrabold text-white">{hearts}/5 Tim</span>
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-duo-border bg-duo-bg/70 px-3 py-2">
                  <Shield className="size-4 text-duo-blue" />
                  <span className="text-xs font-extrabold text-white">
                    {streakFreezes} Đóng băng
                  </span>
                </div>
              </div>
              {shopQuery.data?.doubleXpUntil &&
                new Date(shopQuery.data.doubleXpUntil).getTime() > Date.now() && (
                  <div className="flex items-center gap-2 rounded-2xl border border-duo-gold/40 bg-duo-gold/12 px-3 py-2 text-xs font-extrabold text-duo-gold">
                    <Zap className="size-4 fill-current" />
                    Đang bật X2 Kinh Nghiệm!
                  </div>
                )}
              <p className="text-xs leading-relaxed font-semibold text-duo-text-muted">
                Kiếm Đá Quý khi hoàn thành nhiệm vụ hàng ngày, mở khóa thành tích và lọt Top 3 giải
                đấu tuần!
              </p>
            </TactileCard>

            {/* League Rules Card */}
            <TactileCard className="space-y-3">
              <div className="flex items-center gap-2.5">
                <ScrollText className="size-5 text-duo-purple-light" />
                <h2 className="font-display text-base font-extrabold text-white">
                  Quy Tắc Giải Đấu
                </h2>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed font-semibold text-duo-text-muted">
                <li>
                  • Điểm KN tuần được tính tự động từ bài học, phòng bấm giờ WCA và nhiệm vụ ngày.
                </li>
                <li>
                  • Top 10 tuyển thủ dẫn đầu mỗi tuần được thăng hạng (Đồng → Bạc → Vàng → Lam Ngọc
                  → Kim Cương).
                </li>
                <li>• Top 3 nhận thưởng Đá Quý đặc biệt: 🥇 150 💎, 🥈 100 💎, 🥉 50 💎.</li>
                <li>• Bảng xếp hạng làm mới lúc 00:05 UTC thứ Hai hàng tuần.</li>
              </ul>
            </TactileCard>
          </aside>
        </div>
      </Tabs>
    </div>
  );
}
