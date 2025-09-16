'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { AbstractDto } from '../../../common/dto/AbstractDto';
import EmailEntity from '../email.entity';

export default class EmailDto extends AbstractDto {
  @ApiProperty({ uniqueItems: true })
  address: string;

  @ApiProperty({ uniqueItems: true })
  type: string;

  @ApiProperty()
  priority: number;

  constructor(email: EmailEntity) {
    super(email);
    this.address = email.address;
    this.type = email.type;
    this.priority = email.priority;
  }
}
