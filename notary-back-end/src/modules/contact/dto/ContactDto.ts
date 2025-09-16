'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { ContactConstant } from '../../../common/constants';
import { AbstractDto } from '../../../common/dto/AbstractDto';
import ContactEntity from '../contact.entity';

export default class ContactDto extends AbstractDto {
  @ApiProperty({ uniqueItems: true })
  number: string;

  @ApiProperty()
  type: string;

  @ApiProperty({ enum: ContactConstant.NumberType })
  numberType: ContactConstant.NumberType;

  @ApiProperty()
  priority: number;

  constructor(contact: ContactEntity) {
    super(contact);
    this.number = contact.number;
    this.type = contact.type;
    this.numberType = contact.numberType;
    this.priority = contact.priority;
  }
}
