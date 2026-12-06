import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../common/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ListAlgorithmsQueryDto, RecordDrillBodyDto, ToggleMasteryBodyDto } from './algorithms.dto';
import { AlgorithmsService } from './algorithms.service';

@ApiTags('Algorithms')
@Controller('algorithms')
export class AlgorithmsController {
  constructor(private readonly algorithmsService: AlgorithmsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List F2L/OLL/PLL algorithms with optional user mastery & PB times' })
  listAlgorithms(@Query() query: ListAlgorithmsQueryDto, @CurrentUser() user?: RequestUser) {
    return this.algorithmsService.listAlgorithms(query, user?.id);
  }

  @Put(':id/mastery')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle mastery status for an algorithm (+15 XP on first mastery)' })
  toggleMastery(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: ToggleMasteryBodyDto
  ) {
    return this.algorithmsService.toggleMastery(user.id, id, dto);
  }

  @Post(':id/drills')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Record an algorithm speed drill (+5 XP base, +20 XP PB bonus)' })
  recordDrill(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: RecordDrillBodyDto
  ) {
    return this.algorithmsService.recordDrill(user.id, id, dto);
  }
}
