'use client';

import { ProgressCandyBar } from '@/components/cubilingo/ProgressCandyBar';
import { TactileButton } from '@/components/cubilingo/TactileButton';
import { TactileCard } from '@/components/cubilingo/TactileCard';
import { type DailyQuestItem, useClaimDailyQuest } from '@/hooks/useGamification';
import { CheckCircle2, Gem, Gift, Zap } from 'lucide-react';

interface DailyQuestsCardProps {
  quests: DailyQuestItem[];
  isLoading: boolean;
}

export function DailyQuestsCard({ quests, isLoading }: DailyQuestsCardProps) {
  const claimMutation = useClaimDailyQuest();

  return (
    <TactileCard accentTop="gold" className="space-y-4">
      <div className="flex items-center gap-2.5">
        <Gift className="size-5 text-duo-gold" />
        <h2 className="font-display text-base font-extrabold text-white">Nhiệm Vụ Hàng Ngày</h2>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {['q1', 'q2', 'q3'].map((k) => (
            <div key={k} className="h-20 animate-pulse rounded-2xl bg-duo-card-light" />
          ))}
        </div>
      ) : quests.length === 0 ? (
        <p className="text-xs font-semibold text-duo-text-muted">
          Không có nhiệm vụ nào hôm nay. Hãy quay lại vào ngày mai!
        </p>
      ) : (
        <div className="space-y-3">
          {quests.map((quest) => {
            const canClaim = quest.completed && !quest.claimed;
            return (
              <div
                key={quest.id}
                className="space-y-2.5 rounded-2xl border border-duo-border bg-duo-bg/55 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-extrabold text-white">{quest.title}</p>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-duo-gold/15 px-1.5 py-0.5 text-[10px] font-extrabold text-duo-gold">
                      <Zap className="size-2.5 fill-current" />+{quest.xpReward}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-duo-blue/15 px-1.5 py-0.5 text-[10px] font-extrabold text-duo-blue">
                      <Gem className="size-2.5 fill-current" />+{quest.gemReward}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <ProgressCandyBar
                    value={quest.percentage}
                    max={100}
                    color={quest.completed ? 'green' : 'gold'}
                    size="sm"
                    label={`Tiến độ nhiệm vụ ${quest.title}`}
                  />
                  <div className="flex items-center justify-between text-[11px] font-extrabold">
                    <span className="text-duo-text-muted tabular-nums">
                      {quest.progress}/{quest.targetValue}
                    </span>
                    {quest.claimed ? (
                      <span className="inline-flex items-center gap-1 text-duo-green">
                        <CheckCircle2 className="size-3.5" />
                        Đã nhận thưởng
                      </span>
                    ) : canClaim ? (
                      <TactileButton
                        variant="gold"
                        size="sm"
                        className="h-7 px-3 text-[11px]"
                        disabled={claimMutation.isPending}
                        onClick={() => claimMutation.mutate(quest.id)}
                      >
                        Nhận thưởng
                      </TactileButton>
                    ) : (
                      <span className="text-duo-gold tabular-nums">{quest.percentage}%</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </TactileCard>
  );
}
