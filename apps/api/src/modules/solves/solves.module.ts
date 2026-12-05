import { Module } from '@nestjs/common';
import { SolvesController } from './solves.controller';
import { SolvesService } from './solves.service';

@Module({
  controllers: [SolvesController],
  providers: [SolvesService],
  exports: [SolvesService],
})
export class SolvesModule {}
