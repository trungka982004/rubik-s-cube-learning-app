import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { GuestProgressSyncBodyDto, LessonAttemptBodyDto } from './progress.dto';
import { ProgressService } from './progress.service';

@ApiTags('Progress')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('USER')
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post('lessons/:lessonId/attempt')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a server-graded single-question lesson attempt' })
  attemptLesson(
    @CurrentUser() user: RequestUser,
    @Param('lessonId') lessonId: string,
    @Body() dto: LessonAttemptBodyDto
  ) {
    return this.progressService.submitLessonAttempt(user.id, lessonId, dto);
  }

  @Post('lessons/:lessonId/claim-chest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Claim a unit treasure chest (lesson 5) after finishing lessons 1-4' })
  claimChest(@CurrentUser() user: RequestUser, @Param('lessonId') lessonId: string) {
    return this.progressService.claimChest(user.id, lessonId);
  }

  @Post('hearts/refill')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refill hearts to 5 via practice recovery' })
  refillHearts(@CurrentUser() user: RequestUser) {
    return this.progressService.refillHeartsPractice(user.id);
  }

  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Import local guest lesson progress upon registration or login' })
  syncGuestProgress(@CurrentUser() user: RequestUser, @Body() dto: GuestProgressSyncBodyDto) {
    return this.progressService.syncGuestProgress(user.id, dto);
  }

  @Delete('lessons')
  @ApiOperation({ summary: 'Reset all lesson progress for the authenticated user' })
  resetLessons(@CurrentUser() user: RequestUser) {
    return this.progressService.resetAllLessons(user.id);
  }
}
