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
  AdminAchievementCreateBodyDto,
  AdminAchievementPatchBodyDto,
  AdminAlgorithmCreateBodyDto,
  AdminAlgorithmPatchBodyDto,
  AdminAlgorithmsQueryDto,
  AdminCreateDeletionRequestBodyDto,
  AdminDailyQuestCreateBodyDto,
  AdminDailyQuestPatchBodyDto,
  AdminDeletionRequestsQueryDto,
  AdminGrantUserResourcesBodyDto,
  AdminLessonCreateBodyDto,
  AdminLessonPatchBodyDto,
  AdminResolveDeletionRequestBodyDto,
  AdminSectionCreateBodyDto,
  AdminSectionPatchBodyDto,
  AdminShopItemCreateBodyDto,
  AdminShopItemPatchBodyDto,
  AdminUnitCreateBodyDto,
  AdminUnitPatchBodyDto,
  AdminUpdateUserRoleBodyDto,
  AdminUpdateUserStatusBodyDto,
  AdminUserActivityQueryDto,
  AdminUsersQueryDto,
} from './admin.dto';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ─── Analytics ─────────────────────────────────────────────────────

  @Get('analytics/overview')
  @ApiOperation({ summary: 'Get platform-wide admin analytics overview' })
  getAnalyticsOverview() {
    return this.adminService.getAnalyticsOverview();
  }

  // ─── Users ─────────────────────────────────────────────────────────

  @Get('users')
  @ApiOperation({ summary: 'List users with search, role, pro, and ban filters' })
  listUsers(@Query() query: AdminUsersQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Get('users/:id/activity')
  @ApiOperation({
    summary: 'Get per-user activity, solve analytics, learning progress, and XP ledger',
  })
  getUserActivity(@Param('id') targetUserId: string, @Query() query: AdminUserActivityQueryDto) {
    return this.adminService.getUserActivity(targetUserId, query);
  }

  @Delete('users/:id/solves/:solveId')
  @ApiOperation({ summary: 'Delete a specific solve belonging to a user' })
  deleteUserSolve(@Param('id') targetUserId: string, @Param('solveId') solveId: string) {
    return this.adminService.deleteUserSolve(targetUserId, solveId);
  }

  @Patch('users/:id/role')
  @ApiOperation({ summary: 'Update a user role (USER or ADMIN)' })
  updateUserRole(
    @CurrentUser('id') adminUserId: string,
    @Param('id') targetUserId: string,
    @Body() dto: AdminUpdateUserRoleBodyDto
  ) {
    return this.adminService.updateUserRole(adminUserId, targetUserId, dto);
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Ban/unban a user or toggle Pro status' })
  updateUserStatus(
    @CurrentUser('id') adminUserId: string,
    @Param('id') targetUserId: string,
    @Body() dto: AdminUpdateUserStatusBodyDto
  ) {
    return this.adminService.updateUserStatus(adminUserId, targetUserId, dto);
  }

  @Post('users/:id/grant')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Grant or deduct XP, gems, and hearts with audit trail' })
  grantUserResources(
    @CurrentUser('id') adminUserId: string,
    @Param('id') targetUserId: string,
    @Body() dto: AdminGrantUserResourcesBodyDto
  ) {
    return this.adminService.grantUserResources(adminUserId, targetUserId, dto);
  }

  // ─── Curriculum: Sections ──────────────────────────────────────────

  @Get('curriculum/sections')
  @ApiOperation({ summary: 'List all curriculum sections' })
  listSections() {
    return this.adminService.listSections();
  }

  @Post('curriculum/sections')
  @ApiOperation({ summary: 'Create a curriculum section' })
  createSection(@Body() dto: AdminSectionCreateBodyDto) {
    return this.adminService.createSection(dto);
  }

  @Patch('curriculum/sections/:id')
  @ApiOperation({ summary: 'Update a curriculum section' })
  updateSection(@Param('id') id: string, @Body() dto: AdminSectionPatchBodyDto) {
    return this.adminService.updateSection(id, dto);
  }

  @Delete('curriculum/sections/:id')
  @ApiOperation({ summary: 'Delete a curriculum section' })
  deleteSection(@Param('id') id: string) {
    return this.adminService.deleteSection(id);
  }

  // ─── Curriculum: Units ─────────────────────────────────────────────

  @Get('curriculum/units')
  @ApiOperation({ summary: 'List curriculum units (optionally filtered by sectionId)' })
  listUnits(@Query('sectionId') sectionId?: string) {
    return this.adminService.listUnits(sectionId);
  }

  @Post('curriculum/units')
  @ApiOperation({ summary: 'Create a curriculum unit' })
  createUnit(@Body() dto: AdminUnitCreateBodyDto) {
    return this.adminService.createUnit(dto);
  }

  @Patch('curriculum/units/:id')
  @ApiOperation({ summary: 'Update a curriculum unit' })
  updateUnit(@Param('id') id: string, @Body() dto: AdminUnitPatchBodyDto) {
    return this.adminService.updateUnit(id, dto);
  }

  @Delete('curriculum/units/:id')
  @ApiOperation({ summary: 'Delete a curriculum unit' })
  deleteUnit(@Param('id') id: string) {
    return this.adminService.deleteUnit(id);
  }

  // ─── Curriculum: Lessons ───────────────────────────────────────────

  @Get('curriculum/lessons')
  @ApiOperation({ summary: 'List curriculum lessons (optionally filtered by unitId)' })
  listLessons(@Query('unitId') unitId?: string) {
    return this.adminService.listLessons(unitId);
  }

  @Post('curriculum/lessons')
  @ApiOperation({ summary: 'Create a curriculum lesson' })
  createLesson(@Body() dto: AdminLessonCreateBodyDto) {
    return this.adminService.createLesson(dto);
  }

  @Patch('curriculum/lessons/:id')
  @ApiOperation({ summary: 'Update a curriculum lesson' })
  updateLesson(@Param('id') id: string, @Body() dto: AdminLessonPatchBodyDto) {
    return this.adminService.updateLesson(id, dto);
  }

  @Delete('curriculum/lessons/:id')
  @ApiOperation({ summary: 'Delete a curriculum lesson' })
  deleteLesson(@Param('id') id: string) {
    return this.adminService.deleteLesson(id);
  }

  // ─── Content: Algorithms ───────────────────────────────────────────

  @Get('algorithms')
  @ApiOperation({ summary: 'List all algorithms (optionally filtered by category)' })
  listAlgorithms(@Query() query: AdminAlgorithmsQueryDto) {
    return this.adminService.listAlgorithms(query.category);
  }

  @Post('algorithms')
  @ApiOperation({ summary: 'Create an algorithm' })
  createAlgorithm(@Body() dto: AdminAlgorithmCreateBodyDto) {
    return this.adminService.createAlgorithm(dto);
  }

  @Patch('algorithms/:id')
  @ApiOperation({ summary: 'Update an algorithm' })
  updateAlgorithm(@Param('id') id: string, @Body() dto: AdminAlgorithmPatchBodyDto) {
    return this.adminService.updateAlgorithm(id, dto);
  }

  @Delete('algorithms/:id')
  @ApiOperation({ summary: 'Delete an algorithm' })
  deleteAlgorithm(@Param('id') id: string) {
    return this.adminService.deleteAlgorithm(id);
  }

  // ─── Content: Shop Items ───────────────────────────────────────────

  @Get('shop-items')
  @ApiOperation({ summary: 'List all shop items' })
  listShopItems() {
    return this.adminService.listShopItems();
  }

  @Post('shop-items')
  @ApiOperation({ summary: 'Create a shop item' })
  createShopItem(@Body() dto: AdminShopItemCreateBodyDto) {
    return this.adminService.createShopItem(dto);
  }

  @Patch('shop-items/:id')
  @ApiOperation({ summary: 'Update a shop item' })
  updateShopItem(@Param('id') id: string, @Body() dto: AdminShopItemPatchBodyDto) {
    return this.adminService.updateShopItem(id, dto);
  }

  @Delete('shop-items/:id')
  @ApiOperation({ summary: 'Delete a shop item' })
  deleteShopItem(@Param('id') id: string) {
    return this.adminService.deleteShopItem(id);
  }

  // ─── Content: Achievements ─────────────────────────────────────────

  @Get('achievements')
  @ApiOperation({ summary: 'List all achievements' })
  listAchievements() {
    return this.adminService.listAchievements();
  }

  @Post('achievements')
  @ApiOperation({ summary: 'Create an achievement' })
  createAchievement(@Body() dto: AdminAchievementCreateBodyDto) {
    return this.adminService.createAchievement(dto);
  }

  @Patch('achievements/:id')
  @ApiOperation({ summary: 'Update an achievement' })
  updateAchievement(@Param('id') id: string, @Body() dto: AdminAchievementPatchBodyDto) {
    return this.adminService.updateAchievement(id, dto);
  }

  @Delete('achievements/:id')
  @ApiOperation({ summary: 'Delete an achievement' })
  deleteAchievement(@Param('id') id: string) {
    return this.adminService.deleteAchievement(id);
  }

  // ─── Content: Daily Quests ─────────────────────────────────────────

  @Get('daily-quests')
  @ApiOperation({ summary: 'List all daily quests' })
  listDailyQuests() {
    return this.adminService.listDailyQuests();
  }

  @Post('daily-quests')
  @ApiOperation({ summary: 'Create a daily quest' })
  createDailyQuest(@Body() dto: AdminDailyQuestCreateBodyDto) {
    return this.adminService.createDailyQuest(dto);
  }

  @Patch('daily-quests/:id')
  @ApiOperation({ summary: 'Update a daily quest' })
  updateDailyQuest(@Param('id') id: string, @Body() dto: AdminDailyQuestPatchBodyDto) {
    return this.adminService.updateDailyQuest(id, dto);
  }

  @Delete('daily-quests/:id')
  @ApiOperation({ summary: 'Delete a daily quest' })
  deleteDailyQuest(@Param('id') id: string) {
    return this.adminService.deleteDailyQuest(id);
  }

  // ─── Leaderboard Rollover ──────────────────────────────────────────

  @Post('leaderboard/rollover')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually trigger weekly league rollover' })
  rolloverWeeklyLeagues() {
    return this.adminService.rolloverWeeklyLeagues();
  }

  // ─── Deletion Requests (Google Gmail Notification Queue) ───────────

  @Get('deletion-requests')
  @ApiOperation({ summary: 'List user deletion requests and email dispatch status' })
  listDeletionRequests(@Query() query: AdminDeletionRequestsQueryDto) {
    return this.adminService.listDeletionRequests(query.status);
  }

  @Post('users/:id/deletion-request')
  @ApiOperation({
    summary: 'Create a DB deletion request and notify operator via Google Gmail SMTP',
  })
  createDeletionRequest(
    @CurrentUser() admin: RequestUser,
    @Param('id') targetUserId: string,
    @Body() dto: AdminCreateDeletionRequestBodyDto
  ) {
    return this.adminService.createDeletionRequest(admin.id, admin.email, targetUserId, dto);
  }

  @Patch('deletion-requests/:id')
  @ApiOperation({ summary: 'Mark a deletion request as COMPLETED or REJECTED' })
  resolveDeletionRequest(@Param('id') id: string, @Body() dto: AdminResolveDeletionRequestBodyDto) {
    return this.adminService.resolveDeletionRequest(id, dto);
  }
}
