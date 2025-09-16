import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import WorktimeModule from '../worktime/worktime.module';
import WorkdayEntity from './workday.entity';
import WorkdayResolver from './workday.resolver';
import WorkdayService from './workday.service';

@Module({
  imports: [TypeOrmModule.forFeature([WorkdayEntity]), WorktimeModule],
  exports: [WorkdayService],
  providers: [WorkdayService, WorkdayResolver],
})
export class WorkdayModule {}
