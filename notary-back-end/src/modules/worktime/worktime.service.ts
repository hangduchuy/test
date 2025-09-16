import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractService } from '../../common/abstract.service';
import WorktimeEntity from './worktime.entity';

@Injectable()
export default class WorktimeService extends AbstractService<WorktimeEntity> {
  constructor(
    @InjectRepository(WorktimeEntity)
    public readonly worktimeRepository: Repository<WorktimeEntity>,
  ) {
    super(worktimeRepository);
  }
}
