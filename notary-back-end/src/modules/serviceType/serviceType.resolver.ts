import AbstractResolverFactory from '@common/abstract.resolver';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { validateServiceTypeAuth } from '@common/utils/auth.utils';
import { getCurrentUser } from '@common/utils/request-context';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions, FindManyOptions } from 'typeorm';

import ServiceTypeArgs from './dto/ServiceTypeArgs';
import ServiceTypeInput from './dto/ServiceTypeInput';
import { ServiceTypePagination } from './dto/ServiceTypePagination';
import ServiceTypeEntity from './serviceType.entity';
import ServiceTypeService from './serviceType.service';

const abstractResolver = AbstractResolverFactory(ServiceTypeEntity, ServiceTypeArgs, ServiceTypeInput);

@Resolver(() => ServiceTypeEntity)
export default class ServiceTypeResolver extends abstractResolver {
  constructor(
    private readonly _serviceTypeService: ServiceTypeService,
    private readonly _transactionTypeService: TransactionTypeService,
    private readonly _priceSettingService: PriceSettingService,
  ) {
    super(_serviceTypeService);
  }

  @ResolveField(() => [TransactionTypeEntity])
  async transactionTypes(@Parent() serviceType: ServiceTypeEntity, @Args({ name: 'id', nullable: true }) id?: string) {
    const docs = id
      ? await this._transactionTypeService.find({
          id,
          serviceType: serviceType.id,
        })
      : await this._transactionTypeService.find({
          serviceType: serviceType.id,
        });
    return docs || [];
  }

  @Query(() => ServiceTypePagination, { name: 'findServiceTypeByClientCompany' })
  async getServiceTypeByClientCompany(
    @Args({ type: () => ServiceTypeArgs }) filter: FindManyOptions<ServiceTypeEntity>,
    @Args({ name: 'companyId', nullable: true }) companyId: string,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
  ): Promise<ServiceTypePagination> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const serviceTypeQueryBuilder = this._serviceTypeService.createQueryBuilder('service');

    if (companyId) {
      serviceTypeQueryBuilder
        .innerJoin('service.companies', 'companies')
        .where('companies.id = :companiesId', { companiesId: companyId });
    }

    serviceTypeQueryBuilder.orderBy('service.createdAt', 'ASC');

    const [serviceTypes, itemCount] = await serviceTypeQueryBuilder.getManyAndCount();

    return new ServiceTypePagination(serviceTypes, {
      itemCount,
      pageOptions: pageOptionsDto,
    });
  }

  @ResolveField(() => [TransactionTypeEntity])
  async transactionTypesByClientCompany(
    @Parent() serviceType: ServiceTypeEntity,
    @Args({ name: 'companyId', nullable: true }) companyId?: string,
  ) {
    const filter = {
      serviceType: serviceType.id,
      company: companyId || null,
    };
    const docs = await this._transactionTypeService.find(filter as any);
    return docs || [];
  }

  @Mutation(() => ServiceTypeEntity, { name: 'createServiceTypeEntity' })
  async create(@Args('doc', { type: () => ServiceTypeInput }) doc: DeepPartial<ServiceTypeInput>) {
    return this._serviceTypeService.create(doc as ServiceTypeInput);
  }

  @Mutation(() => ServiceTypeEntity, { name: 'updateServiceTypeEntity' })
  async update(
    @Args('filter', { type: () => ServiceTypeInput }) filter: FindConditions<ServiceTypeEntity>,
    @Args('updatedDoc', { type: () => ServiceTypeInput }) updatedDoc: DeepPartial<ServiceTypeInput>,
  ) {
    const user = getCurrentUser();
    validateServiceTypeAuth(user);
    const result = await this._serviceTypeService.update(filter, updatedDoc as ServiceTypeInput);

    if (result) {
      return result;
    }

    throw new InternalServerErrorException('Failed');
  }

  @ResolveField(() => PriceSettingEntity)
  // defaultPrice for global service type
  async defaultPrice(@Parent() serviceType: ServiceTypeEntity) {
    return this._priceSettingService.getSystemTypePrice(serviceType.id);
  }
}
