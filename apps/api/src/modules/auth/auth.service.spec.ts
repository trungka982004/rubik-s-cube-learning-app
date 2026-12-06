import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findFirst: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    refreshToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let jwtService: JwtService;
  let configService: ConfigService;

  const baseUser = {
    id: 'user-1',
    email: 'cuber@example.com',
    username: 'speedcuber',
    passwordHash: '',
    displayName: null,
    bio: null,
    avatarUrl: null,
    wcaId: null,
    role: 'USER' as const,
    isBanned: false,
    bannedAt: null,
    isPro: false,
    level: 1,
    totalXp: 0,
    gems: 0,
    hearts: 5,
    heartsUpdatedAt: new Date(),
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    streakFreezes: 0,
    doubleXpUntil: null,
    leagueTier: 'BRONZE' as const,
    activeCubeSkin: 'STANDARD' as const,
    experienceLevel: null,
    dailyGoalMinutes: 10,
    useInspection: true,
    inspectionVoiceAlerts: true,
    notificationsEnabled: true,
    soundEnabled: true,
    smartCubeEnabled: false,
    timezone: 'UTC',
    onboardingCompleted: false,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };

    jwtService = new JwtService({});
    configService = new ConfigService({
      JWT_ACCESS_SECRET: 'test-access-secret-key-at-least-32-chars',
      JWT_REFRESH_SECRET: 'test-refresh-secret-key-at-least-32-chars',
      JWT_ACCESS_EXPIRES_IN: '15m',
      JWT_REFRESH_EXPIRES_IN: '30d',
    });

    service = new AuthService(prisma as never, jwtService, configService as never);
  });

  it('registers a user, hashes password with Argon2, and stores refresh token family', async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({
      ...baseUser,
      email: data.email,
      username: data.username,
      passwordHash: data.passwordHash,
    }));
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-1' });

    const bundle = await service.register({
      email: 'cuber@example.com',
      username: 'speedcuber',
      password: 'Password123!',
    });

    expect(bundle.user.email).toBe('cuber@example.com');
    expect(bundle.accessToken).toBeTruthy();
    expect(bundle.refreshToken).toBeTruthy();

    const createdArg = prisma.user.create.mock.calls[0][0].data;
    expect(createdArg.passwordHash).toMatch(/^\$argon2/);
    expect(await argon2.verify(createdArg.passwordHash, 'Password123!')).toBe(true);
    expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1);
  });

  it('rejects duplicate registration with ConflictException', async () => {
    prisma.user.findFirst.mockResolvedValue({
      email: 'cuber@example.com',
      username: 'other',
    });

    await expect(
      service.register({
        email: 'cuber@example.com',
        username: 'speedcuber',
        password: 'Password123!',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('rotates a valid refresh token and revokes the old one within the same family', async () => {
    const familyId = 'family-abc';
    const oldRefresh = await jwtService.signAsync(
      { sub: baseUser.id, familyId, jti: 'jti-1' },
      { secret: 'test-refresh-secret-key-at-least-32-chars', expiresIn: '30d' }
    );

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-1',
      userId: baseUser.id,
      tokenHash: service.hashToken(oldRefresh),
      familyId,
      expiresAt: new Date(Date.now() + 86_400_000),
      revokedAt: null,
      user: baseUser,
    });
    prisma.refreshToken.update.mockResolvedValue({ id: 'rt-1' });
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-2' });

    const rotated = await service.refresh(oldRefresh);

    expect(rotated.accessToken).toBeTruthy();
    expect(rotated.refreshToken).not.toBe(oldRefresh);
    expect(prisma.refreshToken.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'rt-1' } })
    );
    expect(prisma.refreshToken.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ familyId }),
      })
    );
  });

  it('detects refresh token reuse and revokes the entire token family', async () => {
    const familyId = 'family-compromised';
    const replayedToken = await jwtService.signAsync(
      { sub: baseUser.id, familyId, jti: 'jti-old' },
      { secret: 'test-refresh-secret-key-at-least-32-chars', expiresIn: '30d' }
    );

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-old',
      userId: baseUser.id,
      tokenHash: service.hashToken(replayedToken),
      familyId,
      expiresAt: new Date(Date.now() + 86_400_000),
      revokedAt: new Date(Date.now() - 10_000),
      user: baseUser,
    });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });

    await expect(service.refresh(replayedToken)).rejects.toThrow(UnauthorizedException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { familyId, revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });

  it('verifies legacy bcrypt password on login and transparently rehashes to Argon2', async () => {
    const legacyHash = await bcrypt.hash('LegacyPass123!', 4);
    const legacyUser = { ...baseUser, passwordHash: legacyHash };
    prisma.user.findUnique.mockResolvedValue(legacyUser);
    prisma.user.update.mockImplementation(async ({ data }) => ({
      ...legacyUser,
      passwordHash: data.passwordHash,
    }));
    prisma.refreshToken.create.mockResolvedValue({ id: 'rt-legacy' });

    const bundle = await service.login({
      email: 'cuber@example.com',
      password: 'LegacyPass123!',
    });

    expect(bundle.user.email).toBe('cuber@example.com');
    expect(bundle.accessToken).toBeTruthy();
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    const updatedHash = prisma.user.update.mock.calls[0][0].data.passwordHash as string;
    expect(updatedHash).toMatch(/^\$argon2/);
    expect(await argon2.verify(updatedHash, 'LegacyPass123!')).toBe(true);
  });

  it('rejects wrong password for legacy bcrypt hash without rehashing', async () => {
    const legacyHash = await bcrypt.hash('LegacyPass123!', 4);
    prisma.user.findUnique.mockResolvedValue({ ...baseUser, passwordHash: legacyHash });

    await expect(
      service.login({
        email: 'cuber@example.com',
        password: 'WrongPassword!',
      })
    ).rejects.toThrow(UnauthorizedException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects banned user on login with ForbiddenException', async () => {
    const hash = await argon2.hash('Password123!');
    prisma.user.findUnique.mockResolvedValue({
      ...baseUser,
      passwordHash: hash,
      isBanned: true,
      bannedAt: new Date('2026-12-01T00:00:00.000Z'),
    });

    await expect(
      service.login({
        email: 'cuber@example.com',
        password: 'Password123!',
      })
    ).rejects.toThrow(ForbiddenException);
  });

  it('rejects banned user on refresh with ForbiddenException and revokes token family', async () => {
    const familyId = 'family-banned';
    const refreshToken = await jwtService.signAsync(
      { sub: baseUser.id, familyId, jti: 'jti-banned' },
      { secret: 'test-refresh-secret-key-at-least-32-chars', expiresIn: '30d' }
    );

    prisma.refreshToken.findUnique.mockResolvedValue({
      id: 'rt-banned',
      userId: baseUser.id,
      tokenHash: service.hashToken(refreshToken),
      familyId,
      expiresAt: new Date(Date.now() + 86_400_000),
      revokedAt: null,
      user: { ...baseUser, isBanned: true, bannedAt: new Date() },
    });
    prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });

    await expect(service.refresh(refreshToken)).rejects.toThrow(ForbiddenException);
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { familyId, revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
  });
});
