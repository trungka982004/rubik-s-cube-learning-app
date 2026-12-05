import {
  type OnboardingDto,
  type UpdateProfileDto,
  type UserSettingsDto,
  calculateRegeneratedHearts,
  getProgressToNextLevel,
} from '@cubilingo/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EXPERIENCE_TO_PRISMA,
  PRISMA_TO_EXPERIENCE,
  PRISMA_TO_SKIN,
  SKIN_TO_PRISMA,
} from '../../common/mappers/enum.mappers';
import { toAuthUser } from '../../common/mappers/user.mapper';
import { PrismaService } from '../../prisma/prisma.service';
import type { AddFriendBodyDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    const regen = calculateRegeneratedHearts({
      hearts: user.hearts,
      lastRegenAt: user.heartsUpdatedAt,
      now,
    });

    let freshUser = user;
    if (regen.regained > 0) {
      freshUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          hearts: regen.hearts,
          heartsUpdatedAt: regen.updatedRegenAnchor,
        },
      });
    }

    return {
      ...toAuthUser(freshUser, now),
      bio: freshUser.bio,
      leagueTier: freshUser.leagueTier,
      streakFreezes: freshUser.streakFreezes,
      doubleXpUntil: freshUser.doubleXpUntil?.toISOString() ?? null,
      heartsInfo: {
        hearts: regen.hearts,
        nextRegenAt: regen.nextRegenAt?.toISOString() ?? null,
        msUntilNextHeart: regen.msUntilNextHeart,
      },
      levelProgress: getProgressToNextLevel(freshUser.totalXp),
      onboarding: {
        completed: freshUser.onboardingCompleted,
        experienceLevel: freshUser.experienceLevel
          ? PRISMA_TO_EXPERIENCE[freshUser.experienceLevel]
          : null,
        dailyGoalMinutes: freshUser.dailyGoalMinutes,
      },
      settings: {
        dailyGoalMinutes: freshUser.dailyGoalMinutes,
        soundEnabled: freshUser.soundEnabled,
        useInspection: freshUser.useInspection,
        inspectionVoiceAlerts: freshUser.inspectionVoiceAlerts,
        notificationsEnabled: freshUser.notificationsEnabled,
        activeCubeSkin: PRISMA_TO_SKIN[freshUser.activeCubeSkin],
        smartCubeEnabled: freshUser.smartCubeEnabled,
      },
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.username !== undefined ? { username: dto.username } : {}),
        ...(dto.bio !== undefined ? { bio: dto.bio } : {}),
        ...(dto.wcaId !== undefined ? { wcaId: dto.wcaId } : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
      },
    });
    return this.getMe(userId);
  }

  async completeOnboarding(userId: string, dto: OnboardingDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        experienceLevel: EXPERIENCE_TO_PRISMA[dto.experienceLevel],
        dailyGoalMinutes: dto.dailyGoalMinutes,
        activeCubeSkin: SKIN_TO_PRISMA[dto.cubeTheme],
        notificationsEnabled: dto.notificationsEnabled,
        onboardingCompleted: true,
      },
    });
    return this.getMe(userId);
  }

  async updateSettings(userId: string, dto: UserSettingsDto) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.dailyGoalMinutes !== undefined ? { dailyGoalMinutes: dto.dailyGoalMinutes } : {}),
        ...(dto.soundEnabled !== undefined ? { soundEnabled: dto.soundEnabled } : {}),
        ...(dto.useInspection !== undefined ? { useInspection: dto.useInspection } : {}),
        ...(dto.inspectionVoiceAlerts !== undefined
          ? { inspectionVoiceAlerts: dto.inspectionVoiceAlerts }
          : {}),
        ...(dto.notificationsEnabled !== undefined
          ? { notificationsEnabled: dto.notificationsEnabled }
          : {}),
        ...(dto.activeCubeSkin !== undefined
          ? { activeCubeSkin: SKIN_TO_PRISMA[dto.activeCubeSkin] }
          : {}),
        ...(dto.smartCubeEnabled !== undefined ? { smartCubeEnabled: dto.smartCubeEnabled } : {}),
      },
    });
    return this.getMe(userId);
  }

  async getStats(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [
      lessonsCompleted,
      totalLessons,
      solvesCount,
      best3x3,
      algorithmsMastered,
      totalAlgorithms,
      achievementsUnlocked,
      totalAchievements,
    ] = await Promise.all([
      this.prisma.userLessonProgress.count({ where: { userId, completed: true } }),
      this.prisma.curriculumLesson.count(),
      this.prisma.timerSolve.count({ where: { userId } }),
      this.prisma.timerSolve.aggregate({
        where: { userId, cubeType: 'CUBE_3X3', effectiveTimeMs: { not: null } },
        _min: { effectiveTimeMs: true },
      }),
      this.prisma.userAlgorithmProgress.count({ where: { userId, isMastered: true } }),
      this.prisma.algorithm.count(),
      this.prisma.userAchievement.count({ where: { userId } }),
      this.prisma.achievement.count(),
    ]);

    return {
      userId: user.id,
      level: user.level,
      totalXP: user.totalXp,
      gems: user.gems,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      leagueTier: user.leagueTier,
      levelProgress: getProgressToNextLevel(user.totalXp),
      lessonsCompleted,
      totalLessons,
      solvesCount,
      best3x3TimeMs: best3x3._min.effectiveTimeMs ?? null,
      algorithmsMastered,
      totalAlgorithms,
      achievementsUnlocked,
      totalAchievements,
    };
  }

  async getFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [{ requesterId: userId }, { addresseeId: userId }],
        status: { in: ['ACCEPTED', 'PENDING'] },
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            wcaId: true,
            level: true,
            totalXp: true,
            currentStreak: true,
            leagueTier: true,
          },
        },
        addressee: {
          select: {
            id: true,
            username: true,
            avatarUrl: true,
            wcaId: true,
            level: true,
            totalXp: true,
            currentStreak: true,
            leagueTier: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const friends = friendships.map((f) => {
      const other = f.requesterId === userId ? f.addressee : f.requester;
      return {
        friendshipId: f.id,
        status: f.status,
        direction: f.requesterId === userId ? 'outgoing' : 'incoming',
        user: {
          id: other.id,
          username: other.username,
          avatarUrl: other.avatarUrl,
          wcaId: other.wcaId,
          level: other.level,
          totalXP: other.totalXp,
          streak: other.currentStreak,
          leagueTier: other.leagueTier,
        },
      };
    });

    return { friends };
  }

  async addFriend(userId: string, dto: AddFriendBodyDto) {
    const target = await this.prisma.user.findFirst({
      where: dto.friendUserId
        ? { id: dto.friendUserId }
        : dto.wcaId
          ? { wcaId: dto.wcaId }
          : { username: dto.username },
      select: { id: true, username: true, wcaId: true },
    });

    if (!target) {
      throw new NotFoundException('Target user not found');
    }

    if (target.id === userId) {
      throw new BadRequestException('You cannot add yourself as a friend');
    }

    const existing = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: userId, addresseeId: target.id },
          { requesterId: target.id, addresseeId: userId },
        ],
      },
    });

    if (existing) {
      if (existing.status === 'PENDING' && existing.addresseeId === userId) {
        const accepted = await this.prisma.friendship.update({
          where: { id: existing.id },
          data: { status: 'ACCEPTED' },
        });
        return { friendship: accepted, autoAccepted: true };
      }
      throw new ConflictException('Friendship or pending request already exists');
    }

    const created = await this.prisma.friendship.create({
      data: {
        requesterId: userId,
        addresseeId: target.id,
        status: 'PENDING',
      },
    });

    return { friendship: created, autoAccepted: false };
  }
}
