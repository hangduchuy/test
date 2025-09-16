import AbstractResolverFactory from '@common/abstract.resolver';
import { validateServiceTypeAuth } from '@common/utils/auth.utils';
import { getCurrentUser } from '@common/utils/request-context';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import ServiceTypeService from '@modules/serviceType/serviceType.service';
import { InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions } from 'typeorm';

import TransactionTypeArgs from './dto/TransactionTypeArgs';
import TransactionTypeInput from './dto/TransactionTypeInput';
import TransactionTypeEntity from './transactionType.entity';
import TransactionTypeService from './transactionType.service';

@Resolver(() => TransactionTypeEntity)
export default class TransactionTypeResolver extends AbstractResolverFactory(
  TransactionTypeEntity,
  TransactionTypeArgs,
  TransactionTypeInput,
) {
  constructor(
    private readonly _transactionTypeService: TransactionTypeService,
    private readonly _serviceTypeService: ServiceTypeService,
    private readonly _priceSettingService: PriceSettingService,
  ) {
    super(_transactionTypeService);
  }

  @ResolveField(() => ServiceTypeEntity)
  async serviceType(@Parent() transactionType: TransactionTypeEntity) {
    return this._serviceTypeService.findOne({ id: transactionType.serviceType });
  }

  @ResolveField(() => PriceSettingEntity)
  async defaultPrice(@Parent() transactionType: TransactionTypeEntity) {
    return this._priceSettingService.getTransactionTypePrice(transactionType.id);
  }

  @Mutation(() => TransactionTypeEntity, { name: 'createTransactionTypeEntity' })
  async create(@Args('doc', { type: () => TransactionTypeInput }) doc: DeepPartial<TransactionTypeInput>) {
    return this._transactionTypeService.create(doc as TransactionTypeInput);
  }

  @Mutation(() => TransactionTypeEntity, { name: 'updateTransactionTypeEntity' })
  async update(
    @Args('filter', { type: () => TransactionTypeInput }) filter: FindConditions<TransactionTypeEntity>,
    @Args('updatedDoc', { type: () => TransactionTypeInput }) updatedDoc: DeepPartial<TransactionTypeInput>,
  ) {
    const user = getCurrentUser();
    validateServiceTypeAuth(user);
    const result = await this._transactionTypeService.update(filter, updatedDoc as TransactionTypeInput);

    if (result) {
      return result;
    }

    throw new InternalServerErrorException('Failed');
  }
}
