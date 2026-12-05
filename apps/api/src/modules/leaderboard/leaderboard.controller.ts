import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { GlobalLeaderboardQueryDto } from './leaderboard.dto';
import { LeaderboardService } from './leaderboard.service';

@ApiTags('Leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('weekly')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get weekly league cohort rankings with promote/demote zones' })
  getWeekly(@CurrentUser() user: RequestUser) {
    return this.leaderboardService.getWeeklyLeaderboard(user.id);
  }

  @Get('global')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get global all-time XP leaderboard' })
  getGlobal(@Query() query: GlobalLeaderboardQueryDto, @CurrentUser() user?: RequestUser) {
    return this.leaderboardService.getGlobalLeaderboard(query, user?.id);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user global rank and weekly league standing' })
  getMe(@CurrentUser() user: RequestUser) {
    return this.leaderboardService.getMyRank(user.id);
  }
}
