import { AbstractService } from '@common/abstract.service';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import TransactionService from '@modules/transaction/transaction.service';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import { DeleteResult, FindConditions, In } from 'typeorm';
import { Repository } from 'typeorm';

import ServiceTypeInput from './dto/ServiceTypeInput';
import ServiceTypeEntity from './serviceType.entity';

@Injectable()
export default class ServiceTypeService extends AbstractService<ServiceTypeEntity> {
  constructor(
    @InjectRepository(ServiceTypeEntity)
    public readonly serviceTypeRepository: Repository<ServiceTypeEntity>,
    public readonly transactionTypeService: TransactionTypeService,
    public readonly transactionService: TransactionService,
    private readonly _priceSettingService: PriceSettingService,
  ) {
    super(serviceTypeRepository);
  }

  async deleteCompanyServiceType(filters: FindConditions<ServiceTypeEntity> | string[] | string): Promise<void> {
    if (typeof filters === 'string') {
      await this.repository.query(`DELETE FROM companies_service_types WHERE service_types_id = '${filters}'`);
    } else if (Array.isArray(filters)) {
      await this.repository.query(
        `DELETE FROM companies_service_types WHERE service_types_id = IN('${filters.join("','")}')`,
      );
    } else {
      await this.repository.query(
        `DELETE FROM companies_service_types WHERE service_types_id = '${filters.id as string}'`,
      );
    }
  }

  public async getCompanyServiceType(id: string): Promise<any> {
    let serviceId = null;
    if (typeof id === 'string') {
      serviceId = await this.repository.query(
        `SELECT service_types_id FROM companies_service_types WHERE companies_id = '${id}'`,
      );
    }

    return serviceId;
  }

  public async delete(filters: FindConditions<ServiceTypeEntity> | string[] | string): Promise<DeleteResult> {
    // get all transaction types
    let transactionTypes: TransactionTypeEntity[] = [];
    if (typeof filters === 'string') {
      transactionTypes = await this.transactionTypeService.find({ serviceType: filters });
    } else if (Array.isArray(filters)) {
      transactionTypes = await this.transactionTypeService.find({ serviceType: In(filters) });
    } else {
      transactionTypes = await this.transactionTypeService.find({ serviceType: filters.id });
    }
    // check exists transaction
    const transactions =
      transactionTypes.length === 0
        ? []
        : await this.transactionService.find({ transactionType: In(transactionTypes.map((type) => type.id)) });
    if (transactions.length > 0) {
      throw new InternalServerErrorException('Delete error! There are some transactions still using this service type');
    }
    // delete user service type relation
    await this.deleteCompanyServiceType(filters);
    // delete transaction types
    if (transactionTypes.length > 0) {
      await this.transactionTypeService.delete(transactionTypes.map((type) => type.id));
    }

    return this.repository.softDelete(filters);
  }

  public async create(doc: ServiceTypeInput): Promise<ServiceTypeEntity> {
    const { defaultPriceInput, ...serviceTypeDoc } = doc;

    const saveEntity = this.serviceTypeRepository.create({ ...serviceTypeDoc });

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const serviceType = await this.serviceTypeRepository.save(saveEntity as any);

    // save default price
    await this._priceSettingService.create({
      priceRON: defaultPriceInput.clientRONFee,
      priceInPerson: defaultPriceInput.clientInPersonFee,
      notaryFeePercentage: defaultPriceInput.notaryFeePercentage,
      serviceType: saveEntity.id,
    } as any);

    return serviceType;
  }

  public async update(
    filter: FindConditions<ServiceTypeEntity>,
    updatedDoc: ServiceTypeInput,
  ): Promise<ServiceTypeEntity> {
    const doc = await this.findOne(filter);

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    // update default price
    if (updatedDoc.defaultPriceInput) {
      await this._priceSettingService.update(
        { serviceType: filter.id },
        {
          priceRON: updatedDoc.defaultPriceInput.clientRONFee,
          priceInPerson: updatedDoc.defaultPriceInput.clientInPersonFee,
          notaryFeePercentage: updatedDoc.defaultPriceInput.notaryFeePercentage,
        },
      );
    }

    return this.serviceTypeRepository.save(doc as any) as any;
  }
}
