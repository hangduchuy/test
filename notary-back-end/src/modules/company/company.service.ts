import { AbstractService } from '@common/abstract.service';
import { COMPANY_DEFAULT_ID, invoiceCompanyBaseSQL, invoiceCompanySubSQLs } from '@common/constants/company.constants';
import Order from '@common/constants/order.constant';
import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { generateSQL } from '@common/utils/string.utils';
import { IInvoiceCompanyQuerySQL } from '@interfaces/ICompany';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import FileService from '@modules/file/file.service';
import ServiceTypeEntity from '@modules/serviceType/serviceType.entity';
import ServiceTypeService from '@modules/serviceType/serviceType.service';
import TransactionService from '@modules/transaction/transaction.service';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { plainToInstance } from 'class-transformer';
import { DeepPartial, FindManyOptions, In, Repository } from 'typeorm';

import CompanyEntity from './company.entity';
import CompanyArgs from './dto/CompanyArgs';

@Injectable()
export default class CompanyService extends AbstractService<CompanyEntity> {
  constructor(
    @InjectRepository(CompanyEntity)
    private readonly _companyRepository: Repository<CompanyEntity>,
    public readonly serviceTypeService: ServiceTypeService,
    @Inject(forwardRef(() => TransactionService))
    public readonly transactionService: TransactionService,
    public readonly transactionTypeService: TransactionTypeService,
    @Inject(forwardRef(() => FileService))
    public readonly fileService: FileService,
    @Inject(forwardRef(() => UserService))
    public readonly userService: UserService,
    public readonly elsService: ElasticsearchService,
  ) {
    super(_companyRepository);
  }

  async getCompanyServiceTransType(
    pageOptionsDto: PageOptionsDto,
    transactionType: string,
    query?: string,
  ): Promise<[CompanyEntity[], number]> {
    const queryBuilder = this._companyRepository
      .createQueryBuilder('company')
      .where('company.id NOT IN(:...defaultCompany)', { defaultCompany: [COMPANY_DEFAULT_ID] });

    queryBuilder
      .leftJoinAndSelect('company.priceSettings', 'priceSetting', 'priceSetting.transactionType = :transactionTypeId', {
        transactionTypeId: transactionType,
      })
      .orderBy('priceSetting.id', 'ASC');

    if (query && query?.length > 0) {
      // ============== Search full text ============
      const combineFilterIds = await this.elsService.combineFilterIds([CompanyEntity], {}, query);
      const idsFilter = combineFilterIds[CompanyEntity.elsIndex];
      if (idsFilter.length === 0) {
        // match nothing
        return [[], 0];
      }

      if (idsFilter.length > 1) {
        queryBuilder.andWhere('company.id IN(:...idsFilter)', { idsFilter });
      } else {
        queryBuilder.andWhere('company.id = :idFilter', { idFilter: idsFilter[0] });
      }
    }

    queryBuilder.addOrderBy('company.name', 'ASC');

    if (pageOptionsDto) {
      queryBuilder.take(pageOptionsDto.take);
      queryBuilder.skip(pageOptionsDto.skip);
    }

    return [await queryBuilder.getMany(), await queryBuilder.getCount()];
  }

  /**
   * Throw error directly
   * Error if:
   * - Service types not found
   * - Service types removed had been using by some transactions
   * @param company CompanyEntity
   * @param serviceTypes ServiceTypeEntity[]
   */
  async checkUpdateServiceTypes(
    company: CompanyEntity,
    serviceTypesInput: DeepPartial<ServiceTypeEntity>[],
  ): Promise<void> {
    const serviceTypes = await this.serviceTypeService.find({
      id: In(
        serviceTypesInput.map((serviceTypeInput) => {
          if (typeof serviceTypeInput.id !== 'string') {
            throw new BadRequestException('Invalid input');
          }
          return serviceTypeInput.id;
        }),
      ),
    });
    if (serviceTypesInput.length !== serviceTypes.length) {
      throw new BadRequestException('Service type not found');
    }
    const oldServiceTypes = company.serviceTypes;

    const deletedServiceTypes = oldServiceTypes.filter((oldServiceType) =>
      serviceTypes.every((newServiceType) => newServiceType.id !== oldServiceType.id),
    );

    if (deletedServiceTypes.length > 0) {
      const deletedTransactionTypes = await this.transactionTypeService.find({
        serviceType: In(deletedServiceTypes.map((deletedServiceType) => deletedServiceType.id)),
      });

      if (deletedTransactionTypes.length > 0) {
        const transactions = await this.transactionService
          .createQueryBuilder('transaction')
          .innerJoinAndSelect('transaction.createdBy', 'createdBy', 'createdBy.company = :companyId', {
            companyId: company.id,
          })
          .andWhere('transaction.transactionType In(:...transactionTypeIds)', {
            transactionTypeIds: deletedTransactionTypes.map((deletedTransactionType) => deletedTransactionType.id),
          })
          .andWhere('transaction.status In(:...status)', {
            status: [TransactionStatusEnum.ACTIVE, TransactionStatusEnum.MATCHED],
          })
          .getMany();

        if (transactions.length > 0) {
          throw new BadRequestException(
            'Removed service types still being used by some transactions, please close/cancel/mark complete these transactions before remove',
          );
        }
      }
    }
  }

  // get invoices of company
  async getInvoiceCompany(
    filter: FindManyOptions<CompanyEntity>,
    pageOptionsDto?: PageOptionsDto,
    query?: string,
    hasBalance?: boolean,
  ): Promise<[CompanyEntity[], number]> {
    const { order, id } = filter as CompanyArgs;
    // create data
    const queryResultData: IInvoiceCompanyQuerySQL = {};
    const queryCountData: IInvoiceCompanyQuerySQL = {};

    // select and count
    queryResultData.select = invoiceCompanySubSQLs.select;
    queryCountData.count = invoiceCompanySubSQLs.count;

    // join appointment get cnt
    queryResultData.companyJoinAppointment = invoiceCompanySubSQLs.companyJoinAppointment;

    if (id) {
      queryResultData.filterId = queryCountData.filterId = invoiceCompanySubSQLs.filterId([id]);
    }

    if (query && query?.length > 0) {
      // ============== Search full text ============
      const originalFilterId = id;
      const combineFilterIds = await this.elsService.combineFilterIds(
        [CompanyEntity],
        originalFilterId ? { [CompanyEntity.elsIndex]: [originalFilterId] } : {},
        query,
      );
      if (combineFilterIds[CompanyEntity.elsIndex].length === 0) {
        // match nothing
        return [[], 0];
      }
      queryResultData.filterId = queryCountData.filterId = invoiceCompanySubSQLs.filterId(
        combineFilterIds[CompanyEntity.elsIndex],
      );
    }

    // has balance
    queryResultData.hasBalance = queryCountData.hasBalance = invoiceCompanySubSQLs.hasBalance(hasBalance as any);

    // order
    if (order) {
      let orderField = 'createdAt'; // default
      let orderValue = Order.ASC;
      Object.keys(order).forEach((field) => {
        orderField = field;
        orderValue = (order as any)[field];
      });
      queryResultData.order = invoiceCompanySubSQLs.order(orderField, orderValue);
    }

    // take & skip
    queryResultData.take = invoiceCompanySubSQLs.take(pageOptionsDto?.take as any);
    queryResultData.skip = invoiceCompanySubSQLs.skip(
      ((pageOptionsDto?.page as any) * (pageOptionsDto?.take as any)) as any,
    );
    const queryResult = generateSQL(invoiceCompanyBaseSQL, queryResultData);
    const queryCount = generateSQL(invoiceCompanyBaseSQL, queryCountData);

    // results
    const results = await this.repository.query(queryResult);
    // count
    const count = (await this.repository.query(queryCount))[0].cnt;

    // transform
    const companies = results.map((result: any) => {
      const e = plainToInstance(CompanyEntity, result);

      // assign other params
      e.total = parseInt(result.total || '0', 10);
      e.paid = parseInt(result.paid || '0', 10);
      e.balance = parseInt(result.balance || '0', 10);
      e.appointmentCount = parseInt(result.appointmentCount || '0', 10);

      return e;
    });
    return [companies, count];
  }
}
