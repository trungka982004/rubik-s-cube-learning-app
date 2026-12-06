import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  AddFriendBodyDto,
  OnboardingBodyDto,
  UpdateProfileBodyDto,
  UserSettingsBodyDto,
} from './users.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user profile, settings, and regenerated hearts' })
  getMe(@CurrentUser() user: RequestUser) {
    return this.usersService.getMe(user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update profile fields (username, bio, wcaId, avatarUrl)' })
  updateProfile(@CurrentUser() user: RequestUser, @Body() dto: UpdateProfileBodyDto) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch('me/onboarding')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @ApiOperation({ summary: 'Save onboarding answers and mark onboarding completed' })
  completeOnboarding(@CurrentUser() user: RequestUser, @Body() dto: OnboardingBodyDto) {
    return this.usersService.completeOnboarding(user.id, dto);
  }

  @Patch('me/settings')
  @ApiOperation({ summary: 'Update user audio, timer inspection, notification, and skin settings' })
  updateSettings(@CurrentUser() user: RequestUser, @Body() dto: UserSettingsBodyDto) {
    return this.usersService.updateSettings(user.id, dto);
  }

  @Get('me/stats')
  @ApiOperation({ summary: 'Get aggregated learning, timer, algorithm, and achievement stats' })
  getStats(@CurrentUser() user: RequestUser) {
    return this.usersService.getStats(user.id);
  }

  @Get('me/friends')
  @ApiOperation({ summary: 'List accepted and pending friends' })
  getFriends(@CurrentUser() user: RequestUser) {
    return this.usersService.getFriends(user.id);
  }

  @Post('me/friends')
  @ApiOperation({ summary: 'Send a friend request by username, WCA ID, or user ID' })
  addFriend(@CurrentUser() user: RequestUser, @Body() dto: AddFriendBodyDto) {
    return this.usersService.addFriend(user.id, dto);
  }
}
