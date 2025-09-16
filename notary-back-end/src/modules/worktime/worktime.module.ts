import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import WorktimeEntity from './worktime.entity';
import WorktimeResolver from './worktime.resolver';
import WorktimeService from './worktime.service';

@Module({
  imports: [TypeOrmModule.forFeature([WorktimeEntity])],
  exports: [WorktimeService],
  providers: [WorktimeService, WorktimeResolver],
})
export default class WorktimeModule {}
