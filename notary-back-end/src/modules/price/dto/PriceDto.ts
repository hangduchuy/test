import { AbstractDto } from '@common/dto/AbstractDto';

import type PriceEntity from '../price.entity';

export default class PriceDto extends AbstractDto {
  notaryInPersonOffer?: number;

  notaryRONOffer?: number;

  systemInPersonFee?: number;

  systemRONFee?: number;

  notaryFeePercentage?: number;

  constructor(priceEntity: PriceEntity) {
    super(priceEntity);

    this.notaryInPersonOffer = priceEntity.notaryInPersonOffer;
    this.notaryRONOffer = priceEntity.notaryRONOffer;
    this.systemInPersonFee = priceEntity.systemInPersonFee;
    this.systemRONFee = priceEntity.systemRONFee;
    this.notaryFeePercentage = priceEntity.notaryFeePercentage;
  }
}
