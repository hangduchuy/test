import { Parent, ResolveField, Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import WorktimeDto from '../worktime/dto/WorktimeDto';
import WorktimeService from '../worktime/worktime.service';
import WorkdayArgs from './dto/WorkdayArgs';
import WorkdayInput from './dto/WorkdayInput';
import WorkdayEntity from './workday.entity';
import WorkdayService from './workday.service';

@Resolver(() => WorkdayEntity)
export default class WorkdayResolver extends AbstractResolverFactory(WorkdayEntity, WorkdayArgs, WorkdayInput) {
  constructor(
    private readonly _workdayService: WorkdayService,
    private readonly _worktimeService: WorktimeService,
  ) {
    super(_workdayService);
  }

  @ResolveField()
  async worktimes(@Parent() workday: WorkdayEntity): Promise<WorktimeDto[]> {
    return this._worktimeService.find({ workday: workday.id });
  }
}
