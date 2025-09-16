import AbstractResolverFactory from '@common/abstract.resolver';
import { COMPANY_DEFAULT_ID } from '@common/constants/company.constants';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { getCurrentUser } from '@common/utils/request-context';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import LocationEntity from '@modules/location/location.entity';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import ServiceTypeService from '@modules/serviceType/serviceType.service';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { Args, Mutation, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { DeepPartial, FindConditions, FindManyOptions } from 'typeorm';

import CompanyEntity from './company.entity';
import CompanyService from './company.service';
import CompanyArgs from './dto/CompanyArgs';
import CompanyInput from './dto/CompanyInput';
import { CompanyPagination } from './dto/CompanyPagination';

const abstractResolver = AbstractResolverFactory(CompanyEntity, CompanyArgs, CompanyInput);

@Resolver(() => CompanyEntity)
export default class CompanyResolver extends abstractResolver {
  constructor(
    private readonly _companyService: CompanyService,
    public readonly fileService: FileService,
    public readonly serviceTypeService: ServiceTypeService,
    public readonly priceSettingService: PriceSettingService,
    public readonly transactionTypeService: TransactionTypeService,
  ) {
    super(_companyService);
  }

  @ResolveField(() => FileEntity, { nullable: true })
  async avatar(@Parent() company: CompanyEntity) {
    if (!company.avatar) {
      return null;
    }
    return this.fileService.findById(company.avatar as string);
  }

  @ResolveField(() => [LocationEntity], { nullable: true })
  async locations(@Parent() company: CompanyEntity) {
    const foundCompany = await this._companyService.findById(company.id, { relations: ['locations'] });
    return foundCompany.locations ? foundCompany.locations : [];
  }

  @ResolveField(() => [ServiceTypeEntity])
  async serviceTypes(
    @Parent() company: CompanyEntity,
    @Args({ name: 'transactionType', nullable: true }) transactionType?: string,
  ) {
    const results = await this._companyService.find({ where: { id: company.id }, relations: ['serviceTypes'] });

    const companiesServiceTypes = results[0]?.serviceTypes || [];
    if (transactionType && companiesServiceTypes.length > 0) {
      const serviceTypes = await this.serviceTypeService.serviceTypeRepository
        .createQueryBuilder('serviceType')
        .innerJoin('serviceType.transactionTypes', 'transactionType')
        .where('transactionType.id = :transactionTypeId', { transactionTypeId: transactionType })
        .getMany();
      return serviceTypes;
    }
    return companiesServiceTypes;
  }

  @Query(() => CompanyPagination, { name: 'findServiceTransactionTypeCompanyEntity' })
  async getServiceTransTypeCompany(
    @Args({ name: 'transactionType', nullable: false }) transactionType: string,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
  ): Promise<CompanyPagination> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [companies, itemCount] = await this._companyService.getCompanyServiceTransType(
      pageOptionsDto,
      transactionType,
      query,
    );

    return new CompanyPagination(companies, { itemCount, pageOptions: pageOptionsDto });
  }

  @ResolveField(() => [PriceSettingEntity], { nullable: true })
  async specificPrices(
    @Parent() company: CompanyEntity,
    @Args({ name: 'transactionType', nullable: true }) transactionType?: string,
  ) {
    const prices = await this.priceSettingService.find(
      transactionType ? { transactionType, company: company.id } : { company: company.id },
    );

    const clientDefaultIndex = prices.findIndex((price) => price.company === COMPANY_DEFAULT_ID);
    if (clientDefaultIndex >= 0) {
      prices.splice(clientDefaultIndex, 1);
    }

    return prices;
  }

  @Mutation(() => CompanyEntity, { name: 'updateCompanyEntity' })
  async update(
    @Args('filter', { type: () => CompanyInput }) filter: FindConditions<CompanyEntity>,
    @Args('updatedDoc', { type: () => CompanyInput }) updatedDoc: DeepPartial<CompanyEntity>,
  ) {
    const user = getCurrentUser();
    const foundCompany = await this._companyService.findOne(filter, { relations: ['serviceTypes'] });
    // check permission
    if (
      user?.companyRole !== CompanyRoleType.ADMIN &&
      user?.companyId !== foundCompany.id &&
      user?.role !== RoleType.ADMIN
    ) {
      throw new BadRequestException('Permission denied');
    }
    if (updatedDoc.serviceTypes) {
      await this._companyService.checkUpdateServiceTypes(foundCompany, updatedDoc?.serviceTypes as any);
    }

    const result = await this._companyService.update(filter, updatedDoc);

    if (updatedDoc.serviceTypes) {
      const serviceTypeIds = updatedDoc.serviceTypes.map((serviceTypeId) => serviceTypeId.id) as any;

      await this.transactionTypeService.createCloneTransactionTypesForClientCompany(
        serviceTypeIds,
        foundCompany.id,
        false,
      );
    }

    if (result) {
      return result;
    }

    throw new InternalServerErrorException('Failed');
  }

  @Query(() => CompanyPagination, { name: 'findInvoiceCompanyEntity' })
  async getInvoiceCompany(
    @Args({ type: () => CompanyArgs }) filter: FindManyOptions<CompanyEntity>,
    @Args({ name: 'pagination', nullable: true }) pageOptionsDto?: PageOptionsDto,
    @Args({ name: 'query', nullable: true }) query?: string,
    @Args({ nullable: true, name: 'hasBalance' }) hasBalance?: boolean,
  ): Promise<CompanyPagination> {
    pageOptionsDto = pageOptionsDto || new PageOptionsDto();

    const [companies, itemCount] = await this._companyService.getInvoiceCompany(
      filter,
      pageOptionsDto,
      query,
      hasBalance,
    );

    return new CompanyPagination(companies, {
      itemCount,
      pageOptions: pageOptionsDto,
    });
  }
}
