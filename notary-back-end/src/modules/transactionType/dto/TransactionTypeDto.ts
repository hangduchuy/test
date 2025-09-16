'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';
import { ITransactionTypeConfigs } from '@interfaces/ITransactionType';
import PriceSettingDto from '@modules/priceSetting/dto/PriceSettingDto';
import TransactionDto from '@modules/transaction/dto/TransactionDto';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import TransactionTypeEntity from '../transactionType.entity';

export default class TransactionTypeDto extends AbstractDto {
  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description: string;

  @ApiPropertyOptional({ type: [TransactionDto] })
  transactions: TransactionDto[];

  @ApiPropertyOptional()
  serviceType: string;

  @ApiPropertyOptional()
  company: string;

  @ApiPropertyOptional({ type: [PriceSettingDto] })
  priceSettings: PriceSettingDto[];

  @ApiPropertyOptional()
  configs: ITransactionTypeConfigs;

  constructor(transactionType: TransactionTypeEntity) {
    super(transactionType);

    this.name = transactionType.name;
    this.description = transactionType.description;
    this.transactions = transactionType.transactions as any;
    this.serviceType = transactionType.serviceType;
    this.company = transactionType.company;
    this.priceSettings = transactionType.priceSettings;
    this.configs = transactionType.configs;
  }
}
