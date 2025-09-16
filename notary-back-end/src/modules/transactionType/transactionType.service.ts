import { AbstractService } from '@common/abstract.service';
import { COMPANY_DEFAULT_ID } from '@common/constants/company.constants';
import { NOTARY_DEFAULT_ID } from '@common/constants/user.constant';
import PriceSettingInput from '@modules/priceSetting/dto/PriceSettingInput';
import PriceSettingEntity from '@modules/priceSetting/priceSetting.entity';
import PriceSettingService from '@modules/priceSetting/priceSetting.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { BadRequestException, forwardRef, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import keyBy from 'lodash/keyBy';
import omit from 'lodash/omit';
import { DeepPartial, DeleteResult, FindConditions, In, IsNull, Not, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';

import TransactionTypeInput from './dto/TransactionTypeInput';
import TransactionTypeEntity from './transactionType.entity';

@Injectable()
export default class TransactionTypeService extends AbstractService<TransactionTypeEntity> {
  constructor(
    @InjectRepository(TransactionTypeEntity)
    private readonly _transactionTypeRepository: Repository<TransactionTypeEntity>,
    private readonly _priceSettingService: PriceSettingService,
    @Inject(forwardRef(() => TransactionService))
    public readonly transactionService: TransactionService,
  ) {
    super(_transactionTypeRepository);
  }

  checkOneInput(docCheck: DeepPartial<PriceSettingInput>): boolean {
    if (
      //   !docCheck.clientInPersonFee ||
      //   !docCheck.clientRONFee ||
      !docCheck.notaryGetInPerson ||
      !docCheck.notaryGetRON
    ) {
      return false;
    }
    return true;
  }

  /**
   * Check input price setting
   * @param doc TransactionTypeInput
   * @returns boolean
   */
  checkInput(doc: TransactionTypeInput): boolean {
    if (Array.isArray(doc)) {
      for (const docCheck of doc) {
        if (!this.checkOneInput(docCheck.defaultPriceInput)) {
          return false;
        }
      }
      return true;
    }
    return this.checkOneInput(doc.defaultPriceInput);
  }

  async saveSpecificUserPrices(doc: TransactionTypeInput, transactionTypeId: string): Promise<void> {
    // notary price
    if (Array.isArray(doc.userPriceInputs)) {
      const priceEntities: PriceSettingEntity[] = [];
      doc.userPriceInputs.forEach((userPriceInput) => {
        priceEntities.push({
          priceInPerson: userPriceInput.priceInPerson,
          priceRON: userPriceInput.priceRON,
          notary: userPriceInput.notary,
          transactionType: transactionTypeId,
        } as PriceSettingEntity);
      });
      await this._priceSettingService.createMany(priceEntities);
    }
    // company price
    if (Array.isArray(doc.companyPriceInputs)) {
      const priceEntities: PriceSettingEntity[] = [];
      doc.companyPriceInputs.forEach((companyPriceInput) => {
        priceEntities.push({
          priceInPerson: companyPriceInput.priceInPerson,
          priceRON: companyPriceInput.priceRON,
          company: companyPriceInput.company,
          transactionType: transactionTypeId,
        } as PriceSettingEntity);
      });
      await this._priceSettingService.createMany(priceEntities);
    }
  }

  async updateSpecificUserPrices(transactionTypeInput: TransactionTypeInput, transactionTypeId: string): Promise<void> {
    // notary price
    if (Array.isArray(transactionTypeInput.userPriceInputs)) {
      const { userPriceInputs } = transactionTypeInput;
      const createDocs: PriceSettingEntity[] = [];
      const updateFilters: { id: string }[] = [];
      const updateDocs: PriceSettingInput[] = [];
      const deleteIds: string[] = [];

      // extract update docs & create docs
      userPriceInputs.forEach((userPriceInput) => {
        if (typeof userPriceInput.id === 'string') {
          updateFilters.push({ id: userPriceInput.id });
          updateDocs.push(userPriceInput);
        } else {
          createDocs.push({
            priceInPerson: userPriceInput.priceInPerson,
            priceRON: userPriceInput.priceRON,
            transactionType: transactionTypeId,
            notary: userPriceInput.notary,
          } as PriceSettingEntity);
        }
      });

      // extract delete ids
      const allPriceSettings = await this._priceSettingService.find({
        transactionType: transactionTypeId,
        notary: Not(IsNull()),
      });
      allPriceSettings.forEach((priceSetting) => {
        const isExisting = updateFilters.some((filter) => filter.id === priceSetting.id);
        // exclude default notary
        if (!isExisting && priceSetting.notary !== NOTARY_DEFAULT_ID) {
          deleteIds.push(priceSetting.id);
        }
      });

      // update
      if (updateFilters.length > 0) {
        await this._priceSettingService.updateMany(updateFilters, updateDocs);
      }
      // create
      if (createDocs.length > 0) {
        await this._priceSettingService.createMany(createDocs);
      }
      // delete
      if (deleteIds.length > 0) {
        await this._priceSettingService.delete(deleteIds);
      }
    }
    // company price
    if (Array.isArray(transactionTypeInput.companyPriceInputs)) {
      const { companyPriceInputs } = transactionTypeInput;
      const createDocs: PriceSettingEntity[] = [];
      const updateFilters: { id: string }[] = [];
      const updateDocs: PriceSettingInput[] = [];
      const deleteIds: string[] = [];

      // extract update docs & create docs
      companyPriceInputs.forEach((companyPriceInput) => {
        if (typeof companyPriceInput.id === 'string') {
          updateFilters.push({ id: companyPriceInput.id });
          updateDocs.push(companyPriceInput);
        } else {
          createDocs.push({
            priceInPerson: companyPriceInput.priceInPerson,
            priceRON: companyPriceInput.priceRON,
            transactionType: transactionTypeId,
            company: companyPriceInput.company,
          } as PriceSettingEntity);
        }
      });

      // extract delete ids
      const allPriceSettings = await this._priceSettingService.find({
        transactionType: transactionTypeId,
        company: Not(IsNull()),
      });
      allPriceSettings.forEach((priceSetting) => {
        const isExisting = updateFilters.some((filter) => filter.id === priceSetting.id);
        // exclude default company
        if (!isExisting && priceSetting.company !== COMPANY_DEFAULT_ID) {
          deleteIds.push(priceSetting.id);
        }
      });

      // update
      if (updateFilters.length > 0) {
        await this._priceSettingService.updateMany(updateFilters, updateDocs);
      }
      // create
      if (createDocs.length > 0) {
        await this._priceSettingService.createMany(createDocs);
      }
      // delete
      if (deleteIds.length > 0) {
        await this._priceSettingService.delete(deleteIds);
      }
    }
  }

  public async create(doc: TransactionTypeInput): Promise<TransactionTypeEntity> {
    if (!this.checkInput(doc)) {
      throw new BadRequestException('Please provide client fee & notary will get price');
    }
    const { defaultPriceInput, ...transactionTypeDoc } = doc;

    const saveEntity = this._transactionTypeRepository.create({ ...transactionTypeDoc });

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const transType = await this._transactionTypeRepository.save(saveEntity as any);

    // save default price
    await this._priceSettingService.create({
      priceRON: defaultPriceInput.notaryGetRON,
      priceInPerson: defaultPriceInput.notaryGetInPerson,
      transactionType: transType.id,
    });

    // save specific user prices
    // await this.saveSpecificUserPrices(doc, transType.id);

    return transType;
  }

  public async update(
    filter: FindConditions<TransactionTypeEntity>,
    updatedDoc: TransactionTypeInput,
  ): Promise<TransactionTypeEntity> {
    // check default price input
    if (updatedDoc.defaultPriceInput) {
      if (!this.checkInput(updatedDoc)) {
        throw new BadRequestException('Please provide client fee & notary will get price');
      }
    }

    const doc = await this.findOne(filter);

    Object.keys(omit(updatedDoc, ['defaultPriceInput', 'userPriceInputs'])).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    // UPDATE 27/2/2023 Transaction type only have the notary's negotiated price

    // update default price
    if (updatedDoc.defaultPriceInput) {
      //   await this._priceSettingService.updateMany(
      //     [
      //       { company: NOTARY_DEFAULT_ID, transactionType: doc.id },
      //       { company: COMPANY_DEFAULT_ID, transactionType: doc.id },
      //     ],
      //     [
      //       {
      //         priceRON: updatedDoc.defaultPriceInput.notaryGetRON,
      //         priceInPerson: updatedDoc.defaultPriceInput.notaryGetInPerson,
      //       },
      //       {
      //         priceRON: updatedDoc.defaultPriceInput.clientRONFee,
      //         priceInPerson: updatedDoc.defaultPriceInput.clientInPersonFee,
      //       },
      //     ],
      //   );
      await this._priceSettingService.update(
        { transactionType: doc.id },
        {
          priceRON: updatedDoc.defaultPriceInput.notaryGetRON,
          priceInPerson: updatedDoc.defaultPriceInput.notaryGetInPerson,
        },
      );
    }

    // update/create/delete specific user price
    // await this.updateSpecificUserPrices(updatedDoc, doc.id);

    return this._transactionTypeRepository.save(doc as any) as any;
  }

  public async delete(filters: FindConditions<TransactionTypeEntity> | string[] | string): Promise<DeleteResult> {
    let transactions: TransactionEntity[] = [];
    // get all transaction types
    if (typeof filters === 'string') {
      transactions = await this.transactionService.find({ transactionType: filters });
    } else if (Array.isArray(filters)) {
      transactions = await this.transactionService.find({ transactionType: In(filters) });
    } else {
      transactions = await this.transactionService.find({ transactionType: filters.id });
    }
    // check exists transaction
    if (transactions.length > 0) {
      throw new InternalServerErrorException(
        'Delete error! There are some transactions still using this transaction type',
      );
    }
    // delete price setting
    if (typeof filters === 'string') {
      await this._priceSettingService.delete({ transactionType: filters });
    } else if (Array.isArray(filters)) {
      await this._priceSettingService.delete({ transactionType: In(filters) });
    } else {
      await this._priceSettingService.delete({ transactionType: filters.id });
    }

    return this.repository.softDelete(filters);
  }

  async createClonePriceSettingForTransactionType(
    oldTransactionTypeId: string,
    newTransactionTypeId: string,
  ): Promise<void> {
    const allPriceSettings = await this._priceSettingService.find({
      transactionType: oldTransactionTypeId,
    });

    if (Array.isArray(allPriceSettings)) {
      const priceEntities: PriceSettingEntity[] = [];
      allPriceSettings.forEach((userPriceInput) => {
        priceEntities.push({
          priceInPerson: userPriceInput.priceInPerson,
          priceRON: userPriceInput.priceRON,
          notary: userPriceInput.notary,
          transactionType: newTransactionTypeId,
          company: userPriceInput.company,
        } as PriceSettingEntity);
      });
      await this._priceSettingService.createMany(priceEntities);
    }
  }

  public async createCloneTransactionTypesForClientCompany(
    defaultServiceTypeIds: string[],
    companyId: string,
    isCreateUser: boolean,
  ): Promise<void> {
    const defaultTransactionTypes = await this.find({
      serviceType: In(defaultServiceTypeIds),
      company: null,
    } as any);

    const currCompanyTransactionTypes = await this.find({
      serviceType: In(defaultServiceTypeIds),
      company: companyId,
    });

    const cloneDefaultTransactionTypes = [...defaultTransactionTypes];

    if (Array.isArray(defaultTransactionTypes)) {
      // clone transaction type for the assigned service types
      const transactionTypeEntities: TransactionTypeEntity[] = [];
      let duplicateTransactionTypeIndex = 0;
      defaultTransactionTypes.map((transactionTypes) => {
        const clonedId = uuid();
        const cloneTransactionTypes = {
          id: clonedId,
          name: transactionTypes.name,
          description: transactionTypes.description,
          serviceType: transactionTypes.serviceType,
          company: companyId,
          configs: transactionTypes.configs,
        };
        if (isCreateUser) {
          transactionTypeEntities.push(cloneTransactionTypes as TransactionTypeEntity);
        }

        if (!isCreateUser) {
          if (
            (currCompanyTransactionTypes || [])
              .filter((trans) => trans.serviceType === transactionTypes.serviceType)
              .every((transType) => transType.name !== transactionTypes.name)
          ) {
            transactionTypeEntities.push(cloneTransactionTypes as TransactionTypeEntity);
            duplicateTransactionTypeIndex = duplicateTransactionTypeIndex + 1;
          } else {
            cloneDefaultTransactionTypes.splice(duplicateTransactionTypeIndex, 1);
          }
        }
      });
      if (transactionTypeEntities.length > 0) {
        await this.createMany(transactionTypeEntities);
        await Promise.all(
          transactionTypeEntities.map(async (transactionTypes, index) => {
            await this.createClonePriceSettingForTransactionType(
              cloneDefaultTransactionTypes[index].id,
              transactionTypes.id,
            );
          }),
        );
      }
    }
  }

  async getByTransactionIds(transactionIds: string[]): Promise<TransactionTypeEntity[]> {
    const transactionTypes = await this.createQueryBuilder(this.entityAlias)
      .addSelect(['transaction.id'])
      .innerJoin(`${this.entityAlias}.transactions`, 'transaction')
      .where('transaction.id IN(:...transactionIds)', { transactionIds })
      .getMany();

    const transactionTypeMap = new Map<string, TransactionTypeEntity>();

    transactionTypes.forEach((transactionType) => {
      transactionType.transactions.forEach((transaction) => {
        if (transactionIds.includes(transaction.id)) {
          transactionTypeMap.set(transaction.id, transactionType);
        }
      });
    });

    return transactionIds.map((id) => transactionTypeMap.get(id) || null) as any;
  }

  createLoader() {
    return {
      getByTransactionIds: new DataLoader((transactionIds: string[]) => this.getByTransactionIds(transactionIds)),
      resolverSignatoryTransactionType: new DataLoader(async (signatoryTransactionTypeIds: string[]) => {
        const result = await this._transactionTypeRepository.findByIds(signatoryTransactionTypeIds);
        const resultGroupBy = keyBy(result, 'id');
        return signatoryTransactionTypeIds.map((id) => {
          return resultGroupBy[id];
        });
      }),
    };
  }
}
