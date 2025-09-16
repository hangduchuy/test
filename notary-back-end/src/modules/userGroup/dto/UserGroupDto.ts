'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';
import { ApiPropertyOptional } from '@nestjs/swagger';

import UserGroupEntity from '../userGroup.entity';

export default class UserGroupDto extends AbstractDto {
  constructor(userGroup: UserGroupEntity) {
    super(userGroup);
    this.name = userGroup.name;
  }

  @ApiPropertyOptional()
  name: string;
}
