import { MAX_HEARTS, type ShopPurchaseDto, calculateRegeneratedHearts } from '@cubilingo/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Prisma } from '@prisma/client';
import {
  type AlgorithmMasteredEvent,
  DOMAIN_EVENTS,
  type LessonCompletedEvent,
  type SolveRecordedEvent,
  type XpEarnedEvent,
} from '../../common/events/domain.events';
import { awardUserActivity, getTodayUtcDate } from '../../common/utils/xp-ledger.util';
import { PrismaService } from '../../prisma/prisma.service';

const DAILY_QUEST_TEMPLATES = [
  {
    code: 'EARN_50_XP',
    title: 'Kiếm 50 KN hôm nay',
    targetValue: 50,
    xpReward: 30,
    gemReward: 15,
  },
  {
    code: 'COMPLETE_3_LESSONS',
    title: 'Hoàn thành 3 bài học hôm nay',
    targetValue: 3,
    xpReward: 40,
    gemReward: 20,
  },
  {
    code: 'COMPLETE_5_SOLVES',
    title: 'Hoàn thành 5 lần bấm giờ WCA',
    targetValue: 5,
    xpReward: 35,
    gemReward: 15,
  },
] as const;

const DOUBLE_XP_DURATION_MS = 30 * 60 * 1000;

@Injectable()
export class GamificationService {
  private readonly logger = new Logger(GamificationService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ─── Achievements ───────────────────────────────────────────────────

  async getAchievements(userId: string) {
    const [
      user,
      achievements,
      unlockedRows,
      lessonsCompleted,
      solvesCount,
      best3x3,
      pllMasteredCount,
    ] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.achievement.findMany({ orderBy: { xpReward: 'asc' } }),
      this.prisma.userAchievement.findMany({ where: { userId } }),
      this.prisma.userLessonProgress.count({ where: { userId, completed: true } }),
      this.prisma.timerSolve.count({ where: { userId } }),
      this.prisma.timerSolve.aggregate({
        where: { userId, cubeType: 'CUBE_3X3', effectiveTimeMs: { not: null } },
        _min: { effectiveTimeMs: true },
      }),
      this.prisma.userAlgorithmProgress.count({
        where: { userId, isMastered: true, algorithm: { category: 'PLL' } },
      }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const unlockedMap = new Map(unlockedRows.map((u) => [u.achievementId, u.unlockedAt]));
    const best3x3Ms = best3x3._min.effectiveTimeMs ?? null;

    const items = achievements.map((ach) => {
      const unlockedAt = unlockedMap.get(ach.id) ?? null;
      const unlocked = unlockedAt !== null;
      const { current, total, pct } = this.computeAchievementProgress(
        ach.conditionKey,
        ach.targetValue,
        {
          unlocked,
          lessonsCompleted,
          solvesCount,
          best3x3Ms,
          pllMasteredCount,
          streak: user.longestStreak,
          level: user.level,
          leagueTier: user.leagueTier,
        }
      );

      return {
        id: ach.id,
        title: ach.title,
        description: ach.description,
        icon: ach.icon,
        color: ach.color,
        conditionKey: ach.conditionKey,
        xpReward: ach.xpReward,
        gemReward: ach.gemReward,
        unlocked,
        unlockedAt: unlockedAt?.toISOString() ?? null,
        progress: current,
        target: total,
        percentage: pct,
      };
    });

    const unlockedCount = items.filter((a) => a.unlocked).length;
    const totalTrophyXp = items.filter((a) => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0);

    return {
      unlockedCount,
      totalCount: items.length,
      totalTrophyXp,
      items,
    };
  }

  // ─── Daily Quests ───────────────────────────────────────────────────

  async getDailyQuests(userId: string) {
    const today = getTodayUtcDate();
    const quests = await this.ensureTodayQuests(today);

    const userQuests = await this.prisma.userDailyQuest.findMany({
      where: {
        userId,
        questId: { in: quests.map((q) => q.id) },
      },
    });
    const uqMap = new Map(userQuests.map((uq) => [uq.questId, uq]));

    return {
      date: today.toISOString().slice(0, 10),
      quests: quests.map((q) => {
        const uq = uqMap.get(q.id);
        const progress = Math.min(q.targetValue, uq?.progress ?? 0);
        const completed = uq?.completed ?? false;
        return {
          id: q.id,
          code: q.code,
          title: q.title,
          targetValue: q.targetValue,
          progress,
          percentage: Math.round((progress / Math.max(1, q.targetValue)) * 100),
          completed,
          claimed: uq?.claimedAt !== null && uq?.claimedAt !== undefined,
          claimedAt: uq?.claimedAt?.toISOString() ?? null,
          xpReward: q.xpReward,
          gemReward: q.gemReward,
        };
      }),
    };
  }

  async claimDailyQuest(userId: string, questId: string) {
    const quest = await this.prisma.dailyQuest.findUnique({ where: { id: questId } });
    if (!quest) {
      throw new NotFoundException(`Daily quest "${questId}" not found`);
    }

    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const userQuest = await tx.userDailyQuest.findUnique({
        where: { userId_questId: { userId, questId } },
      });

      if (!userQuest || !userQuest.completed) {
        throw new BadRequestException('Quest is not completed yet');
      }

      if (userQuest.claimedAt !== null) {
        throw new ConflictException('Quest reward has already been claimed');
      }

      await tx.userDailyQuest.update({
        where: { id: userQuest.id },
        data: { claimedAt: now },
      });

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp: quest.xpReward,
        gems: quest.gemReward,
        source: 'DAILY_QUEST',
        referenceId: quest.id,
        touchStreak: false,
        now,
      });

      return {
        questId: quest.id,
        claimedAt: now.toISOString(),
        xpAwarded: reward.xpAwarded,
        gemsAwarded: reward.gemsAwarded,
        totalXP: reward.totalXp,
        gems: reward.gems,
        level: reward.level,
      };
    });
  }

  // ─── Gem Shop & Inventory ───────────────────────────────────────────

  async getShopItems(userId: string) {
    const [user, items, inventory] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.shopItem.findMany({ where: { isActive: true }, orderBy: { priceGems: 'asc' } }),
      this.prisma.userInventory.findMany({ where: { userId } }),
    ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    const regen = calculateRegeneratedHearts({
      hearts: user.hearts,
      lastRegenAt: user.heartsUpdatedAt,
      now,
    });
    const invMap = new Map(inventory.map((i) => [i.shopItemId, i]));

    return {
      gems: user.gems,
      hearts: regen.hearts,
      streakFreezes: user.streakFreezes,
      doubleXpUntil: user.doubleXpUntil?.toISOString() ?? null,
      items: items.map((item) => {
        const owned = invMap.get(item.id);
        return {
          id: item.id,
          name: item.name,
          description: item.description,
          icon: item.icon,
          priceGems: item.priceGems,
          itemType: item.itemType,
          ownedQuantity: owned?.quantity ?? 0,
          equipped: owned?.equipped ?? false,
        };
      }),
    };
  }

  async purchaseShopItem(userId: string, dto: ShopPurchaseDto) {
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const item = await tx.shopItem.findUnique({ where: { id: dto.itemSlug } });
      if (!item || !item.isActive) {
        throw new NotFoundException(`Shop item "${dto.itemSlug}" not found`);
      }

      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
      const quantity =
        item.itemType === 'CUBE_SKIN' || item.itemType === 'HEART_REFILL' ? 1 : dto.quantity;
      const totalCost = item.priceGems * quantity;

      if (user.gems < totalCost) {
        throw new BadRequestException({
          code: 'INSUFFICIENT_GEMS',
          message: `Không đủ Đá Quý! Cần ${totalCost} 💎, hiện có ${user.gems} 💎.`,
        });
      }

      const userUpdate: Prisma.UserUpdateInput = {
        gems: { decrement: totalCost },
      };

      if (item.itemType === 'HEART_REFILL') {
        const regen = calculateRegeneratedHearts({
          hearts: user.hearts,
          lastRegenAt: user.heartsUpdatedAt,
          now,
        });
        if (regen.hearts >= MAX_HEARTS) {
          throw new BadRequestException('Bạn đã có đầy 5 tim rồi!');
        }
        userUpdate.hearts = MAX_HEARTS;
        userUpdate.heartsUpdatedAt = now;
      } else if (item.itemType === 'DOUBLE_XP_BOOST') {
        const baseTime =
          user.doubleXpUntil && user.doubleXpUntil.getTime() > now.getTime()
            ? user.doubleXpUntil.getTime()
            : now.getTime();
        userUpdate.doubleXpUntil = new Date(baseTime + DOUBLE_XP_DURATION_MS * quantity);
      } else if (item.itemType === 'STREAK_FREEZE') {
        userUpdate.streakFreezes = { increment: quantity };
      } else if (item.itemType === 'CUBE_SKIN') {
        const existingSkin = await tx.userInventory.findUnique({
          where: { userId_shopItemId: { userId, shopItemId: item.id } },
        });
        if (existingSkin) {
          throw new ConflictException('Bạn đã sở hữu skin này rồi!');
        }
        userUpdate.activeCubeSkin = 'CYBERPUNK';
      }

      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: userUpdate,
      });

      if (item.itemType === 'STREAK_FREEZE' || item.itemType === 'CUBE_SKIN') {
        await tx.userInventory.upsert({
          where: { userId_shopItemId: { userId, shopItemId: item.id } },
          update: {
            quantity: { increment: quantity },
            ...(item.itemType === 'CUBE_SKIN' ? { equipped: true } : {}),
          },
          create: {
            userId,
            shopItemId: item.id,
            quantity,
            equipped: item.itemType === 'CUBE_SKIN',
          },
        });
      }

      return {
        purchased: {
          itemSlug: item.id,
          name: item.name,
          quantity,
          totalCostGems: totalCost,
        },
        gemsRemaining: updatedUser.gems,
        hearts: updatedUser.hearts,
        streakFreezes: updatedUser.streakFreezes,
        doubleXpUntil: updatedUser.doubleXpUntil?.toISOString() ?? null,
        activeCubeSkin: updatedUser.activeCubeSkin,
      };
    });
  }

  // ─── Event Listeners (Auto Achievements & Daily Quests) ─────────────

  @OnEvent(DOMAIN_EVENTS.LESSON_COMPLETED)
  async handleLessonCompleted(event: LessonCompletedEvent): Promise<void> {
    try {
      await this.incrementDailyQuest(event.userId, 'COMPLETE_3_LESSONS', 1);

      const completedCount = await this.prisma.userLessonProgress.count({
        where: { userId: event.userId, completed: true },
      });

      if (completedCount >= 1) await this.tryUnlockAchievement(event.userId, 'first_lesson');
      if (completedCount >= 25) await this.tryUnlockAchievement(event.userId, 'lessons_25');
      if (completedCount >= 125) await this.tryUnlockAchievement(event.userId, 'all_lessons');
    } catch (err) {
      this.logger.warn(`Failed to process LESSON_COMPLETED event: ${String(err)}`);
    }
  }

  @OnEvent(DOMAIN_EVENTS.SOLVE_RECORDED)
  async handleSolveRecorded(event: SolveRecordedEvent): Promise<void> {
    try {
      await this.incrementDailyQuest(event.userId, 'COMPLETE_5_SOLVES', 1);
      await this.tryUnlockAchievement(event.userId, 'first_solve');

      if (event.cubeType === 'CUBE_3X3' && event.effectiveTimeMs !== null) {
        if (event.effectiveTimeMs < 60_000) {
          await this.tryUnlockAchievement(event.userId, 'sub_60_3x3');
        }
        if (event.effectiveTimeMs < 30_000) {
          await this.tryUnlockAchievement(event.userId, 'sub_30_3x3');
        }
        if (event.effectiveTimeMs < 15_000) {
          await this.tryUnlockAchievement(event.userId, 'sub_15_3x3');
        }
      }
    } catch (err) {
      this.logger.warn(`Failed to process SOLVE_RECORDED event: ${String(err)}`);
    }
  }

  @OnEvent(DOMAIN_EVENTS.ALGORITHM_MASTERED)
  async handleAlgorithmMastered(event: AlgorithmMasteredEvent): Promise<void> {
    try {
      if (event.category === 'PLL') {
        const [totalPll, masteredPll] = await Promise.all([
          this.prisma.algorithm.count({ where: { category: 'PLL' } }),
          this.prisma.userAlgorithmProgress.count({
            where: { userId: event.userId, isMastered: true, algorithm: { category: 'PLL' } },
          }),
        ]);
        if (totalPll > 0 && masteredPll >= totalPll) {
          await this.tryUnlockAchievement(event.userId, 'algo_pll_master');
        }
      }
    } catch (err) {
      this.logger.warn(`Failed to process ALGORITHM_MASTERED event: ${String(err)}`);
    }
  }

  @OnEvent(DOMAIN_EVENTS.XP_EARNED)
  async handleXpEarned(event: XpEarnedEvent): Promise<void> {
    try {
      if (event.amount > 0) {
        await this.incrementDailyQuest(event.userId, 'EARN_50_XP', event.amount);
      }
      if (event.streak >= 7) await this.tryUnlockAchievement(event.userId, 'streak_7');
      if (event.streak >= 30) await this.tryUnlockAchievement(event.userId, 'streak_30');
      if (event.level >= 10) await this.tryUnlockAchievement(event.userId, 'level_10');
    } catch (err) {
      this.logger.warn(`Failed to process XP_EARNED event: ${String(err)}`);
    }
  }

  async tryUnlockAchievement(userId: string, conditionKey: string): Promise<boolean> {
    const achievement = await this.prisma.achievement.findUnique({
      where: { conditionKey },
    });
    if (!achievement) return false;

    const existing = await this.prisma.userAchievement.findUnique({
      where: {
        userId_achievementId: {
          userId,
          achievementId: achievement.id,
        },
      },
    });
    if (existing) return false;

    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.userAchievement.create({
          data: {
            userId,
            achievementId: achievement.id,
          },
        });

        await awardUserActivity({
          tx,
          userId,
          baseXp: achievement.xpReward,
          gems: achievement.gemReward,
          source: 'ACHIEVEMENT',
          referenceId: achievement.id,
          touchStreak: false,
        });
      });
      return true;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        return false;
      }
      throw err;
    }
  }

  private async ensureTodayQuests(today: Date) {
    const quests = [];
    for (const tpl of DAILY_QUEST_TEMPLATES) {
      const q = await this.prisma.dailyQuest.upsert({
        where: { date_code: { date: today, code: tpl.code } },
        update: {},
        create: {
          date: today,
          code: tpl.code,
          title: tpl.title,
          targetValue: tpl.targetValue,
          xpReward: tpl.xpReward,
          gemReward: tpl.gemReward,
        },
      });
      quests.push(q);
    }
    return quests;
  }

  private async incrementDailyQuest(userId: string, code: string, delta: number): Promise<void> {
    const today = getTodayUtcDate();
    const quests = await this.ensureTodayQuests(today);
    const targetQuest = quests.find((q) => q.code === code);
    if (!targetQuest) return;

    const existing = await this.prisma.userDailyQuest.findUnique({
      where: { userId_questId: { userId, questId: targetQuest.id } },
    });

    const nextProgress = Math.min(targetQuest.targetValue, (existing?.progress ?? 0) + delta);
    const completed = nextProgress >= targetQuest.targetValue;

    await this.prisma.userDailyQuest.upsert({
      where: { userId_questId: { userId, questId: targetQuest.id } },
      update: {
        progress: nextProgress,
        completed,
      },
      create: {
        userId,
        questId: targetQuest.id,
        progress: nextProgress,
        completed,
      },
    });
  }

  private computeAchievementProgress(
    conditionKey: string,
    targetValue: number,
    ctx: {
      unlocked: boolean;
      lessonsCompleted: number;
      solvesCount: number;
      best3x3Ms: number | null;
      pllMasteredCount: number;
      streak: number;
      level: number;
      leagueTier: string;
    }
  ): { current: number; total: number; pct: number } {
    if (ctx.unlocked) {
      return { current: targetValue, total: targetValue, pct: 100 };
    }

    switch (conditionKey) {
      case 'first_lesson':
      case 'lessons_25':
      case 'all_lessons': {
        const current = Math.min(targetValue, ctx.lessonsCompleted);
        return { current, total: targetValue, pct: Math.round((current / targetValue) * 100) };
      }
      case 'first_solve': {
        const current = Math.min(1, ctx.solvesCount);
        return { current, total: 1, pct: current * 100 };
      }
      case 'sub_60_3x3':
      case 'sub_30_3x3':
      case 'sub_15_3x3': {
        const achieved = ctx.best3x3Ms !== null && ctx.best3x3Ms < targetValue;
        return { current: achieved ? 1 : 0, total: 1, pct: achieved ? 100 : 0 };
      }
      case 'streak_7':
      case 'streak_30': {
        const current = Math.min(targetValue, ctx.streak);
        return { current, total: targetValue, pct: Math.round((current / targetValue) * 100) };
      }
      case 'algo_pll_master': {
        const current = Math.min(targetValue, ctx.pllMasteredCount);
        return { current, total: targetValue, pct: Math.round((current / targetValue) * 100) };
      }
      case 'level_10': {
        const current = Math.min(targetValue, ctx.level);
        return { current, total: targetValue, pct: Math.round((current / targetValue) * 100) };
      }
      case 'diamond_league': {
        const achieved = ctx.leagueTier === 'DIAMOND';
        return { current: achieved ? 1 : 0, total: 1, pct: achieved ? 100 : 0 };
      }
      default:
        return { current: 0, total: targetValue, pct: 0 };
    }
  }
}
