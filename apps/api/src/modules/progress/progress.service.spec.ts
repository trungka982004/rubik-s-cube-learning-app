import { BadRequestException } from '@nestjs/common';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import { DOMAIN_EVENTS } from '../../common/events/domain.events';
import { ProgressService } from './progress.service';

describe('ProgressService', () => {
  let service: ProgressService;
  let eventEmitter: { emit: jest.Mock };
  let tx: {
    user: { findUniqueOrThrow: jest.Mock; update: jest.Mock };
    userLessonProgress: { findUnique: jest.Mock; upsert: jest.Mock; count: jest.Mock };
    xpTransaction: { create: jest.Mock };
    leagueWeekEntry: { upsert: jest.Mock };
  };
  let prisma: {
    curriculumLesson: { findUnique: jest.Mock };
    $transaction: jest.Mock;
  };

  const sampleLesson = {
    id: '1-1-1',
    unitId: 'u1-1',
    sectionNum: 1,
    unitNum: 1,
    lessonNum: 1,
    globalOrder: 1,
    nodeType: 'STANDARD' as const,
    title: 'Nhận Diện 6 Mặt Khối',
    subtitle: 'U, D, L, R, F, B',
    question: 'Chữ cái R đại diện cho mặt nào?',
    notation: 'R',
    options: ['Mặt Phải', 'Mặt Trái', 'Mặt Trước', 'Mặt Sau'],
    correctAnswer: 0,
    explanation: 'R là Right',
    xpReward: 20,
    gemReward: 0,
    cubeSituationKey: 'solved',
  };

  const baseUser = {
    id: 'user-1',
    totalXp: 490,
    level: 1,
    gems: 100,
    hearts: 5,
    heartsUpdatedAt: new Date(),
    currentStreak: 2,
    longestStreak: 2,
    lastActiveDate: new Date(Date.now() - 86_400_000),
    streakFreezes: 0,
    doubleXpUntil: null as Date | null,
    leagueTier: 'BRONZE' as const,
  };

  beforeEach(() => {
    eventEmitter = { emit: jest.fn() };
    tx = {
      user: {
        findUniqueOrThrow: jest.fn().mockResolvedValue({ ...baseUser }),
        update: jest.fn().mockResolvedValue({}),
      },
      userLessonProgress: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({}),
        count: jest.fn().mockResolvedValue(4),
      },
      xpTransaction: { create: jest.fn().mockResolvedValue({}) },
      leagueWeekEntry: { upsert: jest.fn().mockResolvedValue({}) },
    };
    prisma = {
      curriculumLesson: { findUnique: jest.fn().mockResolvedValue(sampleLesson) },
      $transaction: jest.fn((cb: (client: typeof tx) => Promise<unknown>) => cb(tx)),
    };

    service = new ProgressService(prisma as never, eventEmitter as unknown as EventEmitter2);
  });

  it('awards XP, levels up, increments streak, and emits events on correct answer', async () => {
    const res = await service.submitLessonAttempt('user-1', '1-1-1', {
      selectedOptionIndex: 0,
      timeSpentSeconds: 18,
    });

    expect(res.correct).toBe(true);
    expect(res.xpAwarded).toBe(20);
    expect(res.totalXP).toBe(510);
    expect(res.level).toBe(2);
    expect(res.streak).toBe(3);
    expect(res.heartsRemaining).toBe(5);
    expect(tx.xpTransaction.create).toHaveBeenCalledTimes(1);
    expect(tx.leagueWeekEntry.upsert).toHaveBeenCalledTimes(1);
    expect(eventEmitter.emit).toHaveBeenCalledWith(
      DOMAIN_EVENTS.LESSON_COMPLETED,
      expect.objectContaining({ userId: 'user-1', lessonId: '1-1-1', xpAwarded: 20 })
    );
  });

  it('doubles XP when user has an active doubleXpUntil boost', async () => {
    tx.user.findUniqueOrThrow.mockResolvedValue({
      ...baseUser,
      doubleXpUntil: new Date(Date.now() + 600_000),
    });

    const res = await service.submitLessonAttempt('user-1', '1-1-1', {
      selectedOptionIndex: 0,
      timeSpentSeconds: 12,
    });

    expect(res.xpAwarded).toBe(40);
    expect(res.totalXP).toBe(530);
  });

  it('deducts 1 heart on wrong answer without awarding XP', async () => {
    const res = await service.submitLessonAttempt('user-1', '1-1-1', {
      selectedOptionIndex: 2,
      timeSpentSeconds: 10,
    });

    expect(res.correct).toBe(false);
    expect(res.heartsRemaining).toBe(4);
    expect(res.xpAwarded).toBe(0);
    expect(tx.xpTransaction.create).not.toHaveBeenCalled();
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });

  it('blocks attempt when user has 0 hearts', async () => {
    tx.user.findUniqueOrThrow.mockResolvedValue({
      ...baseUser,
      hearts: 0,
      heartsUpdatedAt: new Date(),
    });

    await expect(
      service.submitLessonAttempt('user-1', '1-1-1', {
        selectedOptionIndex: 0,
        timeSpentSeconds: 10,
      })
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks chest claim when fewer than 4 lessons in the unit are completed', async () => {
    prisma.curriculumLesson.findUnique.mockResolvedValue({
      ...sampleLesson,
      id: '1-1-5',
      lessonNum: 5,
      nodeType: 'CHEST',
      xpReward: 50,
      gemReward: 50,
    });
    tx.userLessonProgress.count.mockResolvedValue(3);

    await expect(service.claimChest('user-1', '1-1-5')).rejects.toThrow(BadRequestException);
  });
});
