'use strict';

import { AbstractDto } from '@common/dto/AbstractDto';

import type PriceSettingEntity from '../priceSetting.entity';

export default class PriceSettingDto extends AbstractDto {
  clientInPersonFee: number;

  clientRONFee: number;

  notaryGetInPerson: number;

  notaryGetRON: number;

  priceInPerson: number;

  priceRON: number;

  notary: string;

  company: unknown;

  transactionType: string;

  notaryFeePercentage: number;

  constructor(price: PriceSettingEntity) {
    super(price);
    this.clientInPersonFee = price?.clientInPersonFee;
    this.clientRONFee = price?.clientRONFee;
    this.notaryGetInPerson = price?.notaryGetInPerson;
    this.notaryGetRON = price?.notaryGetRON;
    this.priceInPerson = price?.priceInPerson;
    this.priceRON = price?.priceRON;
    this.notary = price.notary;
    this.company = price.company;
    this.transactionType = price.transactionType;
    this.notaryFeePercentage = price?.notaryFeePercentage;
  }
}
