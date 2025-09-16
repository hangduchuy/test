'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';
import TransactionTypeDto from '@modules/transactionType/dto/TransactionTypeDto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import ServiceTypeEntity from '../serviceType.entity';

export default class ServiceTypeDto extends AbstractDto {
  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description: string;

  @ApiPropertyOptional({ type: [TransactionTypeDto] })
  transactionTypes: TransactionTypeDto[];

  constructor(serviceType: ServiceTypeEntity) {
    super(serviceType);
    this.name = serviceType.name;
    this.description = serviceType.description;
    this.transactionTypes = serviceType.transactionTypes as any;
  }
}
