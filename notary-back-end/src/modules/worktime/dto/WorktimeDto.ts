'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { AbstractDto } from '../../../common/dto/AbstractDto';
import WorktimeEntity from '../worktime.entity';

export default class WorktimeDto extends AbstractDto {
  @ApiProperty()
  from: string;

  @ApiProperty()
  to: string;

  constructor(worktime: WorktimeEntity) {
    super(worktime);

    this.from = worktime.from;
    this.to = worktime.to;
  }
}
