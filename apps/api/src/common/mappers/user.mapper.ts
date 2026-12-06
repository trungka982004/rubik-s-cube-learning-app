import { type AuthUser, calculateRegeneratedHearts } from '@cubilingo/shared';
import type { User } from '@prisma/client';

export function toAuthUser(user: User, now: Date = new Date()): AuthUser {
  const regen = calculateRegeneratedHearts({
    hearts: user.hearts,
    lastRegenAt: user.heartsUpdatedAt,
    now,
  });

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    isBanned: user.isBanned,
    level: user.level,
    totalXP: user.totalXp,
    gems: user.gems,
    hearts: regen.hearts,
    streak: user.currentStreak,
    longestStreak: user.longestStreak,
    isPro: user.isPro,
    onboardingCompleted: user.onboardingCompleted,
    wcaId: user.wcaId,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
  };
}
