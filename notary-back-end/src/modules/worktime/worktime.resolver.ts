import { Resolver } from '@nestjs/graphql';

import AbstractResolverFactory from '../../common/abstract.resolver';
import WorktimeArgs from './dto/WorktimeArgs';
import WorktimeInput from './dto/WorktimeInput';
import WorktimeEntity from './worktime.entity';
import WorktimeService from './worktime.service';

@Resolver(() => WorktimeEntity)
export default class WorktimeResolver extends AbstractResolverFactory(WorktimeEntity, WorktimeArgs, WorktimeInput) {
  constructor(private readonly _worktimeService: WorktimeService) {
    super(_worktimeService);
  }
}
