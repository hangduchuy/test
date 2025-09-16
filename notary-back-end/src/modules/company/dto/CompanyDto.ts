'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';
import type { IAddress } from '@interfaces/IAddress';
import type TransactionTypeEntity from '@modules/transactionType/transactionType.entity';

import type CompanyEntity from '../company.entity';

export default class CompanyDto extends AbstractDto {
  name: string;

  address: IAddress;

  avatar: unknown;

  total: number;

  paid: number;

  balance: number;

  appointmentCount: number;

  transactionType: TransactionTypeEntity[];

  constructor(company: CompanyEntity) {
    super(company);
    this.name = company.name;
    this.address = company.address;
    this.avatar = company.avatar;
    this.total = company.total;
    this.paid = company.paid;
    this.balance = company.balance;
    this.appointmentCount = company.appointmentCount;
    this.transactionType = company.transactionTypes;
  }
}
