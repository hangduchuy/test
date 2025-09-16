import { AbstractService } from '@common/abstract.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import PriceSettingEntity from './priceSetting.entity';

@Injectable()
export default class PriceSettingService extends AbstractService<PriceSettingEntity> {
  constructor(
    @InjectRepository(PriceSettingEntity)
    private readonly _priceSettingRepository: Repository<PriceSettingEntity>,
  ) {
    super(_priceSettingRepository);
  }

  async getTransactionTypePrice(transactionTypeId: string): Promise<PriceSettingEntity> {
    const notaryPrice = await this._priceSettingRepository.findOne({
      where: {
        transactionType: transactionTypeId,
      },
    });

    // our app surcharges
    const clientPrice = await this._priceSettingRepository
      .createQueryBuilder('priceSetting')
      .innerJoin('priceSetting.serviceType', 'serviceType')
      .innerJoin('serviceType.transactionTypes', 'transactionTypes')
      .where('transactionTypes.id = :transactionTypeId', { transactionTypeId })
      .getOne();

    const defaultPrice = new PriceSettingEntity() as any;
    defaultPrice.clientInPersonFee = clientPrice?.priceInPerson;
    defaultPrice.clientRONFee = clientPrice?.priceRON;
    defaultPrice.notaryGetInPerson = notaryPrice?.priceInPerson;
    defaultPrice.notaryGetRON = notaryPrice?.priceRON;

    defaultPrice.notaryFeePercentage = clientPrice?.notaryFeePercentage;

    return defaultPrice;
  }

  async getSystemTypePrice(serviceTypeId: string): Promise<PriceSettingEntity> {
    const res = await this._priceSettingRepository.findOne({
      serviceType: serviceTypeId,
    });

    const defaultPrice = new PriceSettingEntity() as any;
    defaultPrice.clientInPersonFee = res?.priceInPerson;
    defaultPrice.clientRONFee = res?.priceRON;
    defaultPrice.notaryFeePercentage = res?.notaryFeePercentage;

    return defaultPrice;
  }
}
