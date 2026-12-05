'use client';

import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { type AchievementItem, useAchievements } from '@/hooks/useGamification';
import { cn } from '@/lib/utils';
import { Award, Calendar, CheckCircle2, Gem, Lock, Sparkles, Trophy, Zap } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';

type FilterTab = 'all' | 'unlocked' | 'locked';

function formatUnlockDate(iso: string | null): string {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function TrophyCard({ item }: { item: AchievementItem }) {
  const accentColor = item.color || '#FFC800';

  return (
    <TactileCard
      className={cn(
        'flex flex-col justify-between gap-4 transition-all',
        item.unlocked
          ? 'border-duo-gold/50 bg-duo-card hover:border-duo-gold/80'
          : 'border-duo-card-border bg-duo-card/85 opacity-90 hover:border-duo-card-light-border'
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              'flex size-14 shrink-0 items-center justify-center rounded-2xl border-2 text-3xl',
              item.unlocked ? 'shadow-[0_0_20px_rgba(255,200,0,0.18)]' : 'grayscale-[0.65]'
            )}
            style={{
              backgroundColor: item.unlocked ? `${accentColor}22` : '#1f2d38',
              borderColor: item.unlocked ? accentColor : '#2a3f4f',
            }}
          >
            <span aria-hidden="true">{item.icon}</span>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {item.unlocked ? (
              <span className="inline-flex items-center gap-1 rounded-xl border border-duo-green/40 bg-duo-green/15 px-2.5 py-1 font-display text-[11px] font-extrabold uppercase text-duo-green">
                <CheckCircle2 className="size-3.5" />
                Đã mở
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-xl border border-duo-card-light-border bg-duo-card-light px-2.5 py-1 font-display text-[11px] font-extrabold uppercase text-duo-text-muted">
                <Lock className="size-3" />
                Chưa mở
              </span>
            )}

            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-duo-gold/15 px-2 py-0.5 text-[11px] font-extrabold text-duo-gold">
                <Zap className="size-3 fill-current" />+{item.xpReward} KN
              </span>
              {item.gemReward > 0 && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-duo-blue/15 px-2 py-0.5 text-[11px] font-extrabold text-duo-blue">
                  <Gem className="size-3 fill-current" />+{item.gemReward}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-display text-base font-extrabold text-white">{item.title}</h3>
          <p className="mt-1 text-sm leading-relaxed font-semibold text-duo-text-muted">
            {item.description}
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-duo-border pt-3">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-duo-text-muted">Tiến độ</span>
          <span className={cn('tabular-nums', item.unlocked ? 'text-duo-gold' : 'text-duo-blue')}>
            {item.progress}/{item.target} ({item.percentage}%)
          </span>
        </div>
        <ProgressCandyBar
          value={item.percentage}
          max={100}
          color={item.unlocked ? 'gold' : 'blue'}
          size="sm"
          label={`Tiến độ thành tích ${item.title}`}
        />
        {item.unlocked && item.unlockedAt && (
          <div className="flex items-center gap-1.5 pt-0.5 text-[11px] font-bold text-duo-text-muted">
            <Calendar className="size-3.5 text-duo-gold" />
            <span>Mở khóa ngày {formatUnlockDate(item.unlockedAt)}</span>
          </div>
        )}
      </div>
    </TactileCard>
  );
}

export function TrophyCabinetView() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<FilterTab>('all');

  const achievementsQuery = useAchievements(isAuthenticated);

  const items = achievementsQuery.data?.items ?? [];
  const unlockedCount = achievementsQuery.data?.unlockedCount ?? 0;
  const totalCount = achievementsQuery.data?.totalCount ?? 0;
  const totalTrophyXp = achievementsQuery.data?.totalTrophyXp ?? 0;
  const completionPct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  const filteredItems = useMemo(() => {
    if (filter === 'unlocked') return items.filter((a) => a.unlocked);
    if (filter === 'locked') return items.filter((a) => !a.unlocked);
    return items;
  }, [items, filter]);

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6">
      {/* Header Banner */}
      <TactileCard accentTop="gold" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 border-duo-gold/60 bg-duo-gold/15 text-duo-gold">
              <Trophy className="size-8" />
            </div>
            <div>
              <p className="font-display text-[11px] font-extrabold uppercase tracking-widest text-duo-gold">
                Phòng Truyền Thống
              </p>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
                Tủ Cúp &amp; Thành Tích
              </h1>
              <p className="mt-0.5 text-sm font-semibold text-duo-text-muted">
                Chinh phục các cột mốc bài học, chuỗi ngày, thuật toán PLL và tốc độ WCA để nhận KN
                &amp; Đá Quý!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <div className="rounded-2xl border-2 border-duo-gold/40 bg-duo-gold/10 px-4 py-2 text-center">
              <div className="font-display text-xl font-extrabold text-duo-gold tabular-nums">
                {unlockedCount}/{totalCount}
              </div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                Đã mở khóa
              </div>
            </div>
            <div className="rounded-2xl border-2 border-duo-purple/40 bg-duo-purple/10 px-4 py-2 text-center">
              <div className="font-display text-xl font-extrabold text-duo-purple-light tabular-nums">
                +{totalTrophyXp.toLocaleString('vi-VN')}
              </div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-duo-text-muted">
                KN Từ Cúp
              </div>
            </div>
          </div>
        </div>

        {/* Unlock Summary Progress Bar */}
        {isAuthenticated && (
          <div className="space-y-2 rounded-2xl border border-duo-border bg-duo-bg/60 p-4">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-white">
                <Sparkles className="size-4 text-duo-gold" />
                Tiến độ sưu tập huy hiệu
              </span>
              <span className="font-display text-duo-gold tabular-nums">{completionPct}%</span>
            </div>
            <ProgressCandyBar
              value={completionPct}
              max={100}
              color="gold"
              size="lg"
              label="Tổng tiến độ mở khóa thành tích"
            />
          </div>
        )}
      </TactileCard>

      {/* Guest gate */}
      {!authLoading && !isAuthenticated ? (
        <TactileCard className="flex flex-col items-center gap-4 py-14 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border-2 border-duo-gold/40 bg-duo-gold/15">
            <Award className="size-8 text-duo-gold" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-extrabold text-white">
              Đăng nhập để mở Tủ Cúp của riêng bạn
            </h2>
            <p className="max-w-md text-sm font-semibold text-duo-text-muted">
              Mọi huy hiệu bạn đạt được trong lộ trình học, thuật toán và phòng bấm giờ đều được lưu
              vĩnh viễn trên tài khoản.
            </p>
          </div>
          <TactileButton asChild variant="green" size="md">
            <Link href="/login">Đăng nhập ngay</Link>
          </TactileButton>
        </TactileCard>
      ) : (
        <>
          {/* Filter Tabs */}
          <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterTab)}>
            <TabsList>
              <TabsTrigger value="all">Tất cả ({totalCount})</TabsTrigger>
              <TabsTrigger value="unlocked">Đã mở khóa ({unlockedCount})</TabsTrigger>
              <TabsTrigger value="locked">
                Chưa mở ({Math.max(0, totalCount - unlockedCount)})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Cards Grid */}
          {achievementsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((k) => (
                <div
                  key={k}
                  className="h-56 animate-pulse rounded-3xl border-2 border-duo-card-border bg-duo-card"
                />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <TactileCard className="flex flex-col items-center gap-3 py-12 text-center">
              <Trophy className="size-10 text-duo-text-muted" />
              <p className="font-display text-base font-extrabold text-white">
                {filter === 'unlocked'
                  ? 'Bạn chưa mở khóa huy hiệu nào'
                  : 'Bạn đã chinh phục tất cả huy hiệu!'}
              </p>
              <p className="max-w-sm text-sm font-semibold text-duo-text-muted">
                {filter === 'unlocked'
                  ? 'Hoàn thành bài học đầu tiên hoặc ghi nhận một lần bấm giờ để mở chiếc cúp đầu tiên!'
                  : 'Tuyệt vời! Hãy tiếp tục duy trì chuỗi và phá kỷ lục tốc độ của bạn.'}
              </p>
              {filter === 'unlocked' && (
                <TactileButton asChild variant="green" size="sm">
                  <Link href="/learn">Bắt đầu học ngay</Link>
                </TactileButton>
              )}
            </TactileCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <TrophyCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
