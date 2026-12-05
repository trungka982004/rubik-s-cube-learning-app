import { BadRequestException, ConflictException } from '@nestjs/common';
import { GamificationService } from './gamification.service';

describe('GamificationService', () => {
  let service: GamificationService;
  let tx: {
    shopItem: { findUnique: jest.Mock };
    user: { findUniqueOrThrow: jest.Mock; update: jest.Mock };
    userInventory: { findUnique: jest.Mock; upsert: jest.Mock };
    userAchievement: { create: jest.Mock };
    xpTransaction: { create: jest.Mock };
    leagueWeekEntry: { upsert: jest.Mock };
  };
  let prisma: {
    achievement: { findUnique: jest.Mock };
    userAchievement: { findUnique: jest.Mock };
    $transaction: jest.Mock;
  };

  beforeEach(() => {
    tx = {
      shopItem: { findUnique: jest.fn() },
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          id: 'user-1',
          gems: 500,
          hearts: 3,
          heartsUpdatedAt: new Date(),
          streakFreezes: 0,
          doubleXpUntil: null,
          activeCubeSkin: 'STANDARD',
          totalXp: 100,
          level: 1,
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: new Date(),
          leagueTier: 'BRONZE',
        }),
        update: jest.fn().mockImplementation(async ({ data }) => ({
          id: 'user-1',
          gems: 500 - (data.gems?.decrement ?? 0),
          hearts: data.hearts ?? 3,
          streakFreezes: data.streakFreezes?.increment ?? 0,
          doubleXpUntil: data.doubleXpUntil ?? null,
          activeCubeSkin: data.activeCubeSkin ?? 'STANDARD',
        })),
      },
      userInventory: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({}),
      },
      userAchievement: { create: jest.fn().mockResolvedValue({}) },
      xpTransaction: { create: jest.fn().mockResolvedValue({}) },
      leagueWeekEntry: { upsert: jest.fn().mockResolvedValue({}) },
    };

    prisma = {
      achievement: { findUnique: jest.fn() },
      userAchievement: { findUnique: jest.fn() },
      $transaction: jest.fn((cb: (client: typeof tx) => Promise<unknown>) => cb(tx)),
    };

    service = new GamificationService(prisma as never);
  });

  it('atomically deducts gems and increments streakFreezes on freeze purchase', async () => {
    tx.shopItem.findUnique.mockResolvedValue({
      id: 'freeze',
      name: 'Đóng Băng Chuỗi',
      priceGems: 200,
      itemType: 'STREAK_FREEZE',
      isActive: true,
    });

    const res = await service.purchaseShopItem('user-1', { itemSlug: 'freeze', quantity: 2 });

    expect(res.purchased.totalCostGems).toBe(400);
    expect(res.gemsRemaining).toBe(100);
    expect(res.streakFreezes).toBe(2);
    expect(tx.userInventory.upsert).toHaveBeenCalledTimes(1);
  });

  it('rejects purchase when user does not have enough gems', async () => {
    tx.shopItem.findUnique.mockResolvedValue({
      id: 'skin_cyber',
      name: 'Skin Rubik Cyberpunk',
      priceGems: 1200,
      itemType: 'CUBE_SKIN',
      isActive: true,
    });

    await expect(
      service.purchaseShopItem('user-1', { itemSlug: 'skin_cyber', quantity: 1 })
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents re-purchasing an already owned cube skin', async () => {
    tx.user.findUniqueOrThrow.mockResolvedValue({
      id: 'user-1',
      gems: 2000,
      hearts: 5,
      heartsUpdatedAt: new Date(),
      streakFreezes: 0,
      doubleXpUntil: null,
      activeCubeSkin: 'CYBERPUNK',
    });
    tx.shopItem.findUnique.mockResolvedValue({
      id: 'skin_cyber',
      name: 'Skin Rubik Cyberpunk',
      priceGems: 1200,
      itemType: 'CUBE_SKIN',
      isActive: true,
    });
    tx.userInventory.findUnique.mockResolvedValue({ id: 'inv-1' });

    await expect(
      service.purchaseShopItem('user-1', { itemSlug: 'skin_cyber', quantity: 1 })
    ).rejects.toThrow(ConflictException);
  });

  it('unlocks achievement idempotently and grants XP + gem rewards', async () => {
    prisma.achievement.findUnique.mockResolvedValue({
      id: 'achievement-first-lesson',
      conditionKey: 'first_lesson',
      xpReward: 25,
      gemReward: 10,
    });
    prisma.userAchievement.findUnique.mockResolvedValue(null);

    const unlocked = await service.tryUnlockAchievement('user-1', 'first_lesson');

    expect(unlocked).toBe(true);
    expect(tx.userAchievement.create).toHaveBeenCalledTimes(1);
    expect(tx.xpTransaction.create).toHaveBeenCalledTimes(1);
  });
});
