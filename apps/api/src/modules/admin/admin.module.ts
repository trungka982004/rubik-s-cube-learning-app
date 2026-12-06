import { Module } from '@nestjs/common';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { MailService } from './mail.service';

@Module({
  imports: [LeaderboardModule],
  controllers: [AdminController],
  providers: [AdminService, MailService],
  exports: [AdminService],
})
export class AdminModule {}
