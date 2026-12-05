import type { LeagueTier } from '@cubilingo/shared';

export interface LeagueTierMeta {
  tier: LeagueTier;
  nameVi: string;
  shortName: string;
  emoji: string;
  badgeClass: string;
  textClass: string;
  borderClass: string;
}

export const LEAGUE_TIER_META: Record<LeagueTier, LeagueTierMeta> = {
  BRONZE: {
    tier: 'BRONZE',
    nameVi: 'Giải Đấu Đồng',
    shortName: 'Đồng',
    emoji: '🥉',
    badgeClass: 'bg-amber-600/20 text-amber-400 border-amber-500/40',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/50',
  },
  SILVER: {
    tier: 'SILVER',
    nameVi: 'Giải Đấu Bạc',
    shortName: 'Bạc',
    emoji: '🥈',
    badgeClass: 'bg-slate-400/20 text-slate-200 border-slate-300/40',
    textClass: 'text-slate-200',
    borderClass: 'border-slate-300/50',
  },
  GOLD: {
    tier: 'GOLD',
    nameVi: 'Giải Đấu Vàng',
    shortName: 'Vàng',
    emoji: '🥇',
    badgeClass: 'bg-duo-gold/20 text-duo-gold border-duo-gold/40',
    textClass: 'text-duo-gold',
    borderClass: 'border-duo-gold/50',
  },
  SAPPHIRE: {
    tier: 'SAPPHIRE',
    nameVi: 'Giải Đấu Lam Ngọc',
    shortName: 'Lam Ngọc',
    emoji: '💠',
    badgeClass: 'bg-duo-blue/20 text-duo-blue border-duo-blue/40',
    textClass: 'text-duo-blue',
    borderClass: 'border-duo-blue/50',
  },
  DIAMOND: {
    tier: 'DIAMOND',
    nameVi: 'Giải Đấu Kim Cương',
    shortName: 'Kim Cương',
    emoji: '💎',
    badgeClass: 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/50',
  },
};

export const LEAGUE_TIER_ORDER: readonly LeagueTier[] = [
  'BRONZE',
  'SILVER',
  'GOLD',
  'SAPPHIRE',
  'DIAMOND',
];

export function formatCountdownVi(secondsTotal: number): string {
  const safe = Math.max(0, Math.floor(secondsTotal));
  const days = Math.floor(safe / 86_400);
  const hours = Math.floor((safe % 86_400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);

  if (days > 0) {
    return `${days} ngày ${hours} giờ`;
  }
  if (hours > 0) {
    return `${hours} giờ ${minutes} phút`;
  }
  return `${minutes} phút`;
}
