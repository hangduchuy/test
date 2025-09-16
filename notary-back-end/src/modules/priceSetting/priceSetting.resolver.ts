import AbstractResolverFactory from '@common/abstract.resolver';
import { COMPANY_DEFAULT_ID } from '@common/constants/company.constants';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import { UserEntity } from '@modules/user/user.entity';
import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import PriceSettingArgs from './dto/PriceSettingArgs';
import PriceSettingInput from './dto/PriceSettingInput';
import PriceSettingEntity from './priceSetting.entity';
import PriceSettingService from './priceSetting.service';

@Resolver(() => PriceSettingEntity)
export default class PriceSettingResolver extends AbstractResolverFactory(
  PriceSettingEntity,
  PriceSettingArgs,
  PriceSettingInput,
) {
  constructor(
    private readonly _priceSettingService: PriceSettingService,
    @InjectRepository(UserEntity)
    private readonly _userRepository: Repository<UserEntity>,
    public readonly companyService: CompanyService,
  ) {
    super(_priceSettingService);
  }

  @ResolveField(() => UserEntity, { nullable: true })
  async notary(@Parent() priceSetting: PriceSettingEntity) {
    if (!priceSetting.notary) {
      return null;
    }
    const doc = await this._userRepository.findOne({ id: priceSetting.notary });
    return doc;
  }

  @ResolveField(() => CompanyEntity, { nullable: true })
  async company(@Parent() priceSetting: PriceSettingEntity) {
    if (priceSetting.company === COMPANY_DEFAULT_ID || !priceSetting.company) {
      return null;
    }
    const doc = await this.companyService.findOne({ id: priceSetting.company as string });
    return doc;
  }
}
