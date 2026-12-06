import { createHash, randomUUID } from 'node:crypto';
import {
  type AuthUser,
  type LoginDto,
  type RegisterDto,
  calculateRegeneratedHearts,
} from '@cubilingo/shared';
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { User } from '@prisma/client';
import * as argon2 from 'argon2';
import * as bcrypt from 'bcryptjs';
import { toAuthUser } from '../../common/mappers/user.mapper';
import type { AppEnv } from '../../config/env.schema';
import { PrismaService } from '../../prisma/prisma.service';
import type { AccessTokenPayload } from './jwt.strategy';

interface RefreshTokenPayload {
  sub: string;
  familyId: string;
  jti: string;
}

export interface AuthTokenBundle {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<AppEnv, true>
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokenBundle> {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username: dto.username }],
      },
      select: { email: true, username: true },
    });

    if (existing) {
      const field = existing.email === email ? 'email' : 'username';
      throw new ConflictException(`Account with this ${field} already exists`);
    }

    const passwordHash = await argon2.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email,
        username: dto.username,
        passwordHash,
      },
    });

    return this.issueTokenBundle(user, randomUUID());
  }

  async login(dto: LoginDto): Promise<AuthTokenBundle> {
    const email = dto.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    let currentUser = user;
    if (this.isBcryptHash(user.passwordHash)) {
      const validLegacy = await bcrypt.compare(dto.password, user.passwordHash);
      if (!validLegacy) {
        throw new UnauthorizedException('Invalid email or password');
      }
      if (user.isBanned) {
        throw new ForbiddenException('Account is suspended');
      }
      // Transparently upgrade legacy bcrypt hash to Argon2 on successful login
      const upgradedHash = await argon2.hash(dto.password);
      currentUser = await this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: upgradedHash },
      });
    } else {
      const valid = await argon2.verify(user.passwordHash, dto.password);
      if (!valid) {
        throw new UnauthorizedException('Invalid email or password');
      }
      if (user.isBanned) {
        throw new ForbiddenException('Account is suspended');
      }
    }

    return this.issueTokenBundle(currentUser, randomUUID());
  }

  private isBcryptHash(hash: string): boolean {
    return hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$');
  }

  async refresh(rawRefreshToken: string | undefined): Promise<AuthTokenBundle> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    const refreshSecret = this.configService.get('JWT_REFRESH_SECRET', { infer: true });
    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(rawRefreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored) {
      // Possible replay of an already rotated/unknown token within the same family
      if (payload.familyId) {
        await this.revokeFamily(payload.familyId);
      }
      throw new UnauthorizedException('Refresh token invalid or already used');
    }

    if (stored.revokedAt !== null) {
      // Reuse detected — revoke the entire token family immediately
      await this.revokeFamily(stored.familyId);
      throw new UnauthorizedException('Refresh token reuse detected');
    }

    if (stored.expiresAt.getTime() <= Date.now()) {
      await this.prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    if (stored.user.isBanned) {
      await this.revokeFamily(stored.familyId);
      throw new ForbiddenException('Account is suspended');
    }

    const newRefresh = await this.signRefreshToken(stored.user.id, stored.familyId);
    const newHash = this.hashToken(newRefresh);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: now },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: stored.user.id,
          tokenHash: newHash,
          familyId: stored.familyId,
          expiresAt: new Date(now.getTime() + THIRTY_DAYS_MS),
        },
      }),
    ]);

    const accessToken = await this.signAccessToken(stored.user);

    return {
      user: toAuthUser(stored.user, now),
      accessToken,
      refreshToken: newRefresh,
    };
  }

  async logout(rawRefreshToken: string | undefined): Promise<void> {
    if (!rawRefreshToken) return;

    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      select: { familyId: true },
    });

    if (stored) {
      await this.revokeFamily(stored.familyId);
    }
  }

  async getMe(userId: string): Promise<{ user: AuthUser }> {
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

    let currentUser = user;
    if (regen.regained > 0) {
      currentUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          hearts: regen.hearts,
          heartsUpdatedAt: regen.updatedRegenAnchor,
        },
      });
    }

    return { user: toAuthUser(currentUser, now) };
  }

  private async issueTokenBundle(user: User, familyId: string): Promise<AuthTokenBundle> {
    const [accessToken, refreshToken] = await Promise.all([
      this.signAccessToken(user),
      this.signRefreshToken(user.id, familyId),
    ]);

    const now = new Date();
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        familyId,
        expiresAt: new Date(now.getTime() + THIRTY_DAYS_MS),
      },
    });

    return {
      user: toAuthUser(user, now),
      accessToken,
      refreshToken,
    };
  }

  private async signAccessToken(user: User): Promise<string> {
    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };
    return this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_ACCESS_SECRET', { infer: true }),
      expiresIn: this.configService.get('JWT_ACCESS_EXPIRES_IN', { infer: true }),
    });
  }

  private async signRefreshToken(userId: string, familyId: string): Promise<string> {
    const payload: RefreshTokenPayload = {
      sub: userId,
      familyId,
      jti: randomUUID(),
    };
    return this.jwtService.signAsync(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET', { infer: true }),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', { infer: true }),
    });
  }

  private async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }
}
