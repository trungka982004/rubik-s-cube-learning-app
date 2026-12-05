import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { CurriculumService } from './curriculum.service';

@ApiTags('Curriculum')
@Controller('curriculum')
export class CurriculumController {
  constructor(private readonly curriculumService: CurriculumService) {}

  @Get('sections')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get full CFOP curriculum tree with dynamic user unlock status' })
  getSections(@CurrentUser() user?: RequestUser) {
    return this.curriculumService.getSections(user?.id);
  }

  @Get('lessons/:lessonId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get single lesson details without exposing answer key' })
  getLesson(@Param('lessonId') lessonId: string, @CurrentUser() user?: RequestUser) {
    return this.curriculumService.getLessonById(lessonId, user?.id);
  }
}
