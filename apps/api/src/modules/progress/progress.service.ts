import {
  type GuestProgressSyncDto,
  type LessonAttemptDto,
  type LessonAttemptResponse,
  MAX_HEARTS,
  calculateRegeneratedHearts,
} from '@cubilingo/shared';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  DOMAIN_EVENTS,
  type LessonCompletedEvent,
  type XpEarnedEvent,
} from '../../common/events/domain.events';
import { awardUserActivity } from '../../common/utils/xp-ledger.util';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async submitLessonAttempt(
    userId: string,
    lessonId: string,
    dto: LessonAttemptDto
  ): Promise<LessonAttemptResponse> {
    const lesson = await this.prisma.curriculumLesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      throw new NotFoundException(`Lesson "${lessonId}" not found`);
    }

    const now = new Date();

    const txResult = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });

      // Lazily regenerate hearts before checking/deducting
      const regen = calculateRegeneratedHearts({
        hearts: user.hearts,
        lastRegenAt: user.heartsUpdatedAt,
        now,
      });

      const currentHearts = regen.hearts;
      const anchor = regen.updatedRegenAnchor;

      if (currentHearts <= 0) {
        throw new BadRequestException({
          code: 'NO_HEARTS',
          message: 'Bạn đã hết tim! Hãy luyện tập phục hồi hoặc mua thêm tim.',
        });
      }

      const existingProgress = await tx.userLessonProgress.findUnique({
        where: { userId_lessonId: { userId, lessonId } },
      });

      const correct = dto.selectedOptionIndex === lesson.correctAnswer;

      if (!correct) {
        const nextHearts = Math.max(0, currentHearts - 1);
        // When dropping from full MAX_HEARTS, start the regen timer from now
        const nextAnchor = currentHearts === MAX_HEARTS ? now : anchor;

        await tx.user.update({
          where: { id: userId },
          data: {
            hearts: nextHearts,
            heartsUpdatedAt: nextAnchor,
          },
        });

        await tx.userLessonProgress.upsert({
          where: { userId_lessonId: { userId, lessonId } },
          update: {
            attempts: { increment: 1 },
            timeSpentSec: { increment: dto.timeSpentSeconds },
          },
          create: {
            userId,
            lessonId,
            completed: false,
            bestScore: 0,
            attempts: 1,
            timeSpentSec: dto.timeSpentSeconds,
            startedAt: now,
          },
        });

        return {
          response: {
            lessonId: lesson.id,
            correct: false,
            correctAnswerIndex: lesson.correctAnswer,
            explanation: lesson.explanation,
            xpAwarded: 0,
            gemsAwarded: 0,
            heartsRemaining: nextHearts,
            totalXP: user.totalXp,
            level: user.level,
            streak: user.currentStreak,
            completed: existingProgress?.completed ?? false,
          } satisfies LessonAttemptResponse,
          emitCompleted: false,
          xpAwarded: 0,
          totalXp: user.totalXp,
          level: user.level,
          streak: user.currentStreak,
        };
      }

      // Persist regenerated hearts if any were regained
      if (regen.regained > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { hearts: currentHearts, heartsUpdatedAt: anchor },
        });
      }

      const firstTimeComplete = !existingProgress?.completed;
      const baseXp = firstTimeComplete
        ? lesson.xpReward
        : Math.max(5, Math.floor(lesson.xpReward / 4));
      const baseGems = firstTimeComplete ? lesson.gemReward : 0;

      await tx.userLessonProgress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: {
          completed: true,
          bestScore: 100,
          attempts: { increment: 1 },
          timeSpentSec: { increment: dto.timeSpentSeconds },
          completedAt: existingProgress?.completedAt ?? now,
        },
        create: {
          userId,
          lessonId,
          completed: true,
          bestScore: 100,
          attempts: 1,
          timeSpentSec: dto.timeSpentSeconds,
          startedAt: now,
          completedAt: now,
        },
      });

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp,
        gems: baseGems,
        source: lesson.nodeType === 'CHEST' ? 'CHEST' : 'LESSON',
        referenceId: lesson.id,
        touchStreak: true,
        now,
      });

      return {
        response: {
          lessonId: lesson.id,
          correct: true,
          correctAnswerIndex: lesson.correctAnswer,
          explanation: lesson.explanation,
          xpAwarded: reward.xpAwarded,
          gemsAwarded: reward.gemsAwarded,
          heartsRemaining: currentHearts,
          totalXP: reward.totalXp,
          level: reward.level,
          streak: reward.currentStreak,
          completed: true,
        } satisfies LessonAttemptResponse,
        emitCompleted: true,
        xpAwarded: reward.xpAwarded,
        totalXp: reward.totalXp,
        level: reward.level,
        streak: reward.currentStreak,
      };
    });

    if (txResult.emitCompleted) {
      const completedEvt: LessonCompletedEvent = {
        userId,
        lessonId: lesson.id,
        xpAwarded: txResult.xpAwarded,
        isChest: lesson.nodeType === 'CHEST',
      };
      this.eventEmitter.emit(DOMAIN_EVENTS.LESSON_COMPLETED, completedEvt);

      const xpEvt: XpEarnedEvent = {
        userId,
        amount: txResult.xpAwarded,
        totalXp: txResult.totalXp,
        level: txResult.level,
        streak: txResult.streak,
      };
      this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, xpEvt);
    }

    return txResult.response;
  }

  async claimChest(userId: string, lessonId: string) {
    const lesson = await this.prisma.curriculumLesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      throw new NotFoundException(`Lesson "${lessonId}" not found`);
    }
    if (lesson.nodeType !== 'CHEST' && lesson.lessonNum !== 5) {
      throw new BadRequestException('This lesson is not a treasure chest node');
    }

    const now = new Date();
    const requiredIds = [1, 2, 3, 4].map((n) => `${lesson.sectionNum}-${lesson.unitNum}-${n}`);

    const result = await this.prisma.$transaction(async (tx) => {
      const [existing, completedRequired] = await Promise.all([
        tx.userLessonProgress.findUnique({
          where: { userId_lessonId: { userId, lessonId } },
        }),
        tx.userLessonProgress.count({
          where: { userId, lessonId: { in: requiredIds }, completed: true },
        }),
      ]);

      if (existing?.completed) {
        const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
        return {
          alreadyClaimed: true,
          lessonId: lesson.id,
          xpAwarded: 0,
          gemsAwarded: 0,
          totalXP: user.totalXp,
          gems: user.gems,
          level: user.level,
          streak: user.currentStreak,
        };
      }

      if (completedRequired < 4) {
        throw new BadRequestException(
          'Complete all 4 lessons in this unit before claiming the chest'
        );
      }

      await tx.userLessonProgress.upsert({
        where: { userId_lessonId: { userId, lessonId } },
        update: { completed: true, bestScore: 100, completedAt: now },
        create: {
          userId,
          lessonId,
          completed: true,
          bestScore: 100,
          attempts: 1,
          startedAt: now,
          completedAt: now,
        },
      });

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp: lesson.xpReward,
        gems: lesson.gemReward || 50,
        source: 'CHEST',
        referenceId: lesson.id,
        touchStreak: true,
        now,
      });

      return {
        alreadyClaimed: false,
        lessonId: lesson.id,
        xpAwarded: reward.xpAwarded,
        gemsAwarded: reward.gemsAwarded,
        totalXP: reward.totalXp,
        gems: reward.gems,
        level: reward.level,
        streak: reward.currentStreak,
      };
    });

    if (!result.alreadyClaimed) {
      this.eventEmitter.emit(DOMAIN_EVENTS.LESSON_COMPLETED, {
        userId,
        lessonId: lesson.id,
        xpAwarded: result.xpAwarded,
        isChest: true,
      } satisfies LessonCompletedEvent);

      this.eventEmitter.emit(DOMAIN_EVENTS.XP_EARNED, {
        userId,
        amount: result.xpAwarded,
        totalXp: result.totalXP,
        level: result.level,
        streak: result.streak,
      } satisfies XpEarnedEvent);
    }

    return result;
  }

  async refillHeartsPractice(userId: string) {
    const now = new Date();
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        hearts: MAX_HEARTS,
        heartsUpdatedAt: now,
      },
      select: { hearts: true, heartsUpdatedAt: true },
    });

    return {
      hearts: updated.hearts,
      refilledAt: updated.heartsUpdatedAt.toISOString(),
    };
  }

  async syncGuestProgress(userId: string, dto: GuestProgressSyncDto) {
    if (dto.completedLessons.length === 0) {
      return { syncedCount: 0, xpAwarded: 0 };
    }

    const lessonIds = [...new Set(dto.completedLessons.map((item) => item.lessonId))];
    const validLessons = await this.prisma.curriculumLesson.findMany({
      where: { id: { in: lessonIds } },
      select: { id: true, xpReward: true, gemReward: true },
    });
    const validMap = new Map(validLessons.map((l) => [l.id, l]));

    const now = new Date();
    const result = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.userLessonProgress.findMany({
        where: { userId, lessonId: { in: [...validMap.keys()] }, completed: true },
        select: { lessonId: true },
      });
      const existingSet = new Set(existing.map((e) => e.lessonId));

      let syncedCount = 0;
      let totalBaseXp = 0;
      let totalGems = 0;

      for (const item of dto.completedLessons) {
        if (!item.completed) continue;
        const lesson = validMap.get(item.lessonId);
        if (!lesson || existingSet.has(item.lessonId)) continue;

        existingSet.add(item.lessonId);
        syncedCount += 1;
        totalBaseXp += lesson.xpReward;
        totalGems += lesson.gemReward;

        const completedAt = item.completedAt ? new Date(item.completedAt) : now;
        await tx.userLessonProgress.upsert({
          where: { userId_lessonId: { userId, lessonId: item.lessonId } },
          update: {
            completed: true,
            bestScore: item.score ?? 100,
            attempts: Math.max(1, item.attempts),
            completedAt,
          },
          create: {
            userId,
            lessonId: item.lessonId,
            completed: true,
            bestScore: item.score ?? 100,
            attempts: Math.max(1, item.attempts),
            startedAt: completedAt,
            completedAt,
          },
        });
      }

      if (syncedCount === 0) {
        return { syncedCount: 0, xpAwarded: 0, gemsAwarded: 0 };
      }

      const reward = await awardUserActivity({
        tx,
        userId,
        baseXp: totalBaseXp,
        gems: totalGems,
        source: 'LESSON',
        referenceId: 'guest-sync',
        touchStreak: true,
        now,
      });

      return {
        syncedCount,
        xpAwarded: reward.xpAwarded,
        gemsAwarded: reward.gemsAwarded,
        totalXP: reward.totalXp,
        level: reward.level,
      };
    });

    return result;
  }

  async resetAllLessons(userId: string) {
    const deleted = await this.prisma.userLessonProgress.deleteMany({
      where: { userId },
    });
    return {
      success: true,
      deletedCount: deleted.count,
    };
  }
}
