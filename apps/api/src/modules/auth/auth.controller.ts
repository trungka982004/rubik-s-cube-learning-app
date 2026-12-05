import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import type { AppEnv } from '../../config/env.schema';
import { LoginBodyDto, RefreshBodyDto, RegisterBodyDto } from './auth.dto';
import { AuthService } from './auth.service';
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from './jwt.strategy';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService<AppEnv, true>
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Register a new user account and issue HttpOnly auth cookies' })
  async register(@Body() dto: RegisterBodyDto, @Res({ passthrough: true }) res: Response) {
    const bundle = await this.authService.register(dto);
    this.setAuthCookies(res, bundle.accessToken, bundle.refreshToken);
    return {
      user: bundle.user,
      accessToken: bundle.accessToken,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @ApiOperation({ summary: 'Authenticate user and issue HttpOnly auth cookies' })
  async login(@Body() dto: LoginBodyDto, @Res({ passthrough: true }) res: Response) {
    const bundle = await this.authService.login(dto);
    this.setAuthCookies(res, bundle.accessToken, bundle.refreshToken);
    return {
      user: bundle.user,
      accessToken: bundle.accessToken,
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Rotate refresh token and issue fresh access + refresh cookies' })
  async refresh(
    @Req() req: Request,
    @Body() body: RefreshBodyDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const cookieToken =
      typeof req.cookies?.[REFRESH_TOKEN_COOKIE] === 'string'
        ? req.cookies[REFRESH_TOKEN_COOKIE]
        : undefined;
    const rawToken = cookieToken ?? body?.refreshToken;
    const bundle = await this.authService.refresh(rawToken);
    this.setAuthCookies(res, bundle.accessToken, bundle.refreshToken);
    return {
      user: bundle.user,
      accessToken: bundle.accessToken,
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Clear auth cookies and revoke active refresh token family' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const cookieToken =
      typeof req.cookies?.[REFRESH_TOKEN_COOKIE] === 'string'
        ? req.cookies[REFRESH_TOKEN_COOKIE]
        : undefined;
    await this.authService.logout(cookieToken);
    this.clearAuthCookies(res);
    return { success: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return currently authenticated user profile' })
  async me(@CurrentUser() user: RequestUser) {
    return this.authService.getMe(user.id);
  }

  @Get('session')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Return current user session or null without 401 console noise' })
  async session(
    @CurrentUser() user: RequestUser | null,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    if (user) {
      return this.authService.getMe(user.id);
    }
    const refreshCookie =
      typeof req.cookies?.[REFRESH_TOKEN_COOKIE] === 'string'
        ? req.cookies[REFRESH_TOKEN_COOKIE]
        : undefined;
    if (refreshCookie) {
      try {
        const bundle = await this.authService.refresh(refreshCookie);
        this.setAuthCookies(res, bundle.accessToken, bundle.refreshToken);
        return { user: bundle.user };
      } catch {
        this.clearAuthCookies(res);
      }
    }
    return { user: null };
  }

  private setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    const secure =
      this.configService.get('COOKIE_SECURE', { infer: true }) ||
      this.configService.get('NODE_ENV', { infer: true }) === 'production';

    const baseOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure,
      path: '/',
    };

    res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
      ...baseOpts,
      maxAge: FIFTEEN_MINUTES_MS,
    });

    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      ...baseOpts,
      maxAge: THIRTY_DAYS_MS,
    });
  }

  private clearAuthCookies(res: Response): void {
    const secure =
      this.configService.get('COOKIE_SECURE', { infer: true }) ||
      this.configService.get('NODE_ENV', { infer: true }) === 'production';

    const baseOpts = {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure,
      path: '/',
    };

    res.clearCookie(ACCESS_TOKEN_COOKIE, baseOpts);
    res.clearCookie(REFRESH_TOKEN_COOKIE, baseOpts);
  }
}
