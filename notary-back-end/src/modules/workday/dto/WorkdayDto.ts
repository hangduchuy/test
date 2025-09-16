'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { WorkdayConstant } from '../../../common/constants';
import { AbstractDto } from '../../../common/dto/AbstractDto';
import WorkdayEntity from '../workday.entity';

export default class WorkdayDto extends AbstractDto {
  @ApiProperty({ enum: WorkdayConstant })
  day: WorkdayConstant.DATENAME;

  @ApiProperty()
  availability: boolean;

  constructor(workday: WorkdayEntity) {
    super(workday);

    this.day = workday.day;
    this.availability = workday.availability;
  }
}
