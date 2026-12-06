import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import {
  BatchSyncSolvesBodyDto,
  CreateSolveBodyDto,
  ListSolvesQueryDto,
  SolveStatsQueryDtoClass,
  UpdateSolvePenaltyBodyDto,
} from './solves.dto';
import { SolvesService } from './solves.service';

@ApiTags('Solves')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('USER')
@Controller('solves')
export class SolvesController {
  constructor(private readonly solvesService: SolvesService) {}

  @Get()
  @ApiOperation({ summary: 'List timer solves with cursor pagination and session stats' })
  listSolves(@CurrentUser() user: RequestUser, @Query() query: ListSolvesQueryDto) {
    return this.solvesService.listSolves(user.id, query);
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Compute WCA PB, Ao5, Ao12, distribution histogram, CFOP splits, and Coach insights',
  })
  getStats(@CurrentUser() user: RequestUser, @Query() query: SolveStatsQueryDtoClass) {
    return this.solvesService.getStats(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Record a single WCA timer solve (idempotent when clientId provided)' })
  createSolve(@CurrentUser() user: RequestUser, @Body() dto: CreateSolveBodyDto) {
    return this.solvesService.createSolve(user.id, dto);
  }

  @Post('batch')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Batch sync offline timer solves idempotently by clientId' })
  batchSyncSolves(@CurrentUser() user: RequestUser, @Body() dto: BatchSyncSolvesBodyDto) {
    return this.solvesService.batchSyncSolves(user.id, dto);
  }

  @Patch(':id/penalty')
  @ApiOperation({ summary: 'Update solve penalty (none, +2, DNF) without mutating rawTimeMs' })
  updatePenalty(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() dto: UpdateSolvePenaltyBodyDto
  ) {
    return this.solvesService.updatePenalty(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a single solve owned by the user' })
  deleteSolve(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.solvesService.deleteSolve(user.id, id);
  }

  @Delete('sessions/:sessionId/clear')
  @ApiOperation({ summary: 'Clear all solves inside a user-owned solve session' })
  clearSession(@CurrentUser() user: RequestUser, @Param('sessionId') sessionId: string) {
    return this.solvesService.clearSession(user.id, sessionId);
  }
}
