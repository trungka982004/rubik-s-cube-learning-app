import {
  Body,
  Controller,
  Get,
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
import { ShopPurchaseBodyDto } from './gamification.dto';
import { GamificationService } from './gamification.service';

@ApiTags('Gamification')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('achievements')
  @ApiOperation({ summary: 'List all achievements with unlocked status and live progress' })
  getAchievements(@CurrentUser() user: RequestUser) {
    return this.gamificationService.getAchievements(user.id);
  }

  @Get('quests/daily')
  @ApiOperation({ summary: 'Get today daily quests and completion progress' })
  getDailyQuests(@CurrentUser() user: RequestUser) {
    return this.gamificationService.getDailyQuests(user.id);
  }

  @Post('quests/daily/:id/claim')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Claim XP and Gem rewards for a completed daily quest' })
  claimDailyQuest(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.gamificationService.claimDailyQuest(user.id, id);
  }

  @Get('shop/items')
  @ApiOperation({ summary: 'List Gem Shop items alongside user gem balance and inventory' })
  getShopItems(@CurrentUser() user: RequestUser) {
    return this.gamificationService.getShopItems(user.id);
  }

  @Post('shop/purchase')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('USER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Purchase an item from the Gem Shop atomically' })
  purchaseShopItem(@CurrentUser() user: RequestUser, @Body() dto: ShopPurchaseBodyDto) {
    return this.gamificationService.purchaseShopItem(user.id, dto);
  }
}
