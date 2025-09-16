import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractService } from '../../common/abstract.service';
import WorkdayEntity from './workday.entity';

@Injectable()
export default class WorkdayService extends AbstractService<WorkdayEntity> {
  constructor(
    @InjectRepository(WorkdayEntity)
    public readonly workdayRepository: Repository<WorkdayEntity>,
  ) {
    super(workdayRepository);
  }
}
