import { AbstractService } from '@common/abstract.service';
import { UserConstant } from '@common/constants';
import { AppointmentStatus } from '@common/constants/appointment.constant';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import { EmailCategories } from '@common/constants/email.constant';
import { ActivityLogEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { NotificationSubType } from '@common/constants/notification.constant';
import { ScheduledNotaryType, TransactionStatusEnum } from '@common/constants/transaction.constant';
import { TRANSACTION } from '@common/constants/url.constant';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { PageMetaDto } from '@common/dto/PageMetaDto';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { CommonException, PriceException, TransactionException } from '@common/errors';
import { generateException } from '@common/utils/error.utils';
import { getCurrentUser } from '@common/utils/request-context';
import { ServerException } from '@exceptions/server.exception';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import { TransactionRelationKey } from '@interfaces/ITransaction';
import AppointmentService from '@modules/appointment/appointment.service';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import CompanyService from '@modules/company/company.service';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import LocationService from '@modules/location/location.service';
import LoggerService from '@modules/logger/logger.service';
import NotificationService from '@modules/notification/notification.service';
import PriceService from '@modules/price/price.service';
import TransactionTypeService from '@modules/transactionType/transactionType.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import { BadRequestException, ForbiddenException, forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import isEmpty from 'lodash/isEmpty';
import keyBy from 'lodash/keyBy';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial, FindConditions, In, Repository, SelectQueryBuilder, UpdateResult } from 'typeorm';

import { PaginateTransaction } from './dto/PaginateTransaction';
import TransactionArgs from './dto/TransactionArgs';
import TransactionInput from './dto/TransactionInput';
import TransactionSortFields from './dto/TransactionSortFields';
import TransactionEntity from './transaction.entity';

@Injectable()
export default class TransactionService extends AbstractService<TransactionEntity> {
  private readonly _logger = new Logger(TransactionService.name);

  constructor(
    @InjectRepository(TransactionEntity)
    repository: Repository<TransactionEntity>,
    @Inject(forwardRef(() => UserService))
    private readonly _userService: UserService,
    private readonly _notificationService: NotificationService,
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
    @Inject(forwardRef(() => AppointmentService))
    private readonly _appointmentService: AppointmentService,
    public readonly usersLocationsService: UsersLocationsService,
    public readonly locationService: LocationService,
    @Inject(forwardRef(() => CompanyService))
    public readonly companyService: CompanyService,
    @Inject(forwardRef(() => TransactionTypeService))
    public readonly transactionTypeService: TransactionTypeService,
    public readonly loggerService: LoggerService,
    public readonly chatRelationService: ChatRelationService,
    public readonly elsService: ElasticsearchService,
    private readonly _priceService: PriceService,
  ) {
    super(repository);
  }

  async clientFee(transactionId: string): Promise<number> {
    const fee = await this._priceService.getTotalFeeInTransaction(transactionId);
    return fee.clientFee;
  }

  async notaryGet(transactionId: string): Promise<number> {
    const fee = await this._priceService.getTotalFeeInTransaction(transactionId);
    return fee.notaryGet;
  }

  async getOneTransaction(id: string) {
    const currentUser = getCurrentUser();
    try {
      const { role, companyRole, companyId } = currentUser;

      const transactionQueryBuilder = this.createQueryBuilder()
        .setParameters({ id, currentUserId: currentUser.id })
        .where(`${this.entityAlias}.id = :id`);

      if (role === RoleType.CLIENT) {
        // IN CASE: Regular client has to have location permission
        if (companyRole === CompanyRoleType.REGULAR) {
          const permittedLocationIds = await this._getLocationIds(currentUser);
          if (permittedLocationIds.length === 0) {
            throw new ForbiddenException(TransactionException.PERMISSION_DENIED);
          }

          transactionQueryBuilder.andWhere(`${this.entityAlias}.location IN (:...locationIds)`, {
            locationIds: permittedLocationIds,
          });
        }

        transactionQueryBuilder.innerJoin(
          `${this.entityAlias}.createdBy`,
          'createdBy',
          '(createdBy.id = :currentUserId OR createdBy.company = :companyId)',
          { companyId },
        );
      }

      const transaction = await transactionQueryBuilder.getOne();

      if (!transaction) {
        throw new BadRequestException(TransactionException.NOT_FOUND);
      }

      return transaction;
    } catch (error) {
      throw new ServerException({ error, logger: this._logger, serveMessage: TransactionException.GET_ONE_ERROR });
    }
  }

  async getTransactions({
    args,
    pageOptions,
  }: {
    args: TransactionArgs;
    pageOptions: PageOptionsDto;
  }): Promise<PaginateTransaction> {
    const currentUser = getCurrentUser();
    try {
      const { locationIds, onlyMine, withoutNotary, assignerIds, createdBy, query, order } = args;
      const { role, companyRole, companyId } = currentUser;

      const aliases: Partial<Record<TransactionRelationKey, string>> = {};

      const transactionQueryBuilder = this.createQueryBuilder(this.entityAlias).setParameters({
        currentUserId: currentUser.id,
      });

      if (role === RoleType.CLIENT) {
        // IN CASE: Regular client has to have location permission
        if (companyRole === CompanyRoleType.REGULAR) {
          const permittedLocationIds = await this._getLocationIds(currentUser, locationIds);

          if (permittedLocationIds.length === 0) {
            return new PaginateTransaction([], {
              pageOptions,
              itemCount: 0,
            });
          }

          transactionQueryBuilder.andWhere(`${this.entityAlias}.location IN (:...locationIds)`, {
            locationIds: permittedLocationIds,
          });
        }

        if (onlyMine) {
          this._addAlias(aliases, {
            assigners: true,
            createdBy: true,
          });

          transactionQueryBuilder.andWhere(
            `(${aliases.assigners}.id = :currentUserId OR ${aliases.createdBy}.id = :currentUserId)`,
          );

          delete args.assignerIds;
          delete args.createdBy;
        }

        this._addAlias(aliases, {
          createdBy: true,
        });
        transactionQueryBuilder.andWhere(`${aliases.createdBy}.company = :companyId`, {
          companyId,
        });
      }

      if (withoutNotary) {
        this._addAlias(aliases, {
          appointments: true,
        });
        transactionQueryBuilder.andWhere(`${aliases.appointments}.notary IS NULL`);
      }

      if (assignerIds) {
        this._addAlias(aliases, {
          assigners: true,
        });
        transactionQueryBuilder.andWhere(`${aliases.assigners}.id IN (:...assignerIds)`, { assignerIds });
      }

      if (createdBy) {
        this._addAlias(aliases, {
          createdBy: true,
        });
        transactionQueryBuilder.andWhere(`${aliases.createdBy}.id = :createdById`, { createdById: createdBy });
      }

      if (query) {
        const { transactionIds, signatoryIds } = await this.searchELS(query);

        if (transactionIds.length > 0) {
          transactionQueryBuilder.andWhereInIds(transactionIds);
        }

        if (signatoryIds.length > 0) {
          this._addAlias(aliases, {
            signatories: true,
          });

          transactionQueryBuilder.andWhere(`${aliases.signatories}.id IN (:...signatoryIds)`, { signatoryIds });
        }
      }

      // Add sorts
      this._addSortBy({
        order: order!,
        aliases,
        transactionQueryBuilder,
      });

      // Join relationships
      Object.keys(aliases).forEach((alias) => {
        if (alias === 'appointmentAssignment') {
          transactionQueryBuilder
            .setParameters({
              approvedAssignmentStatus: AssignmentStatus.APPROVED,
              approvedAppointmentStatuses: [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED],
            })
            .leftJoin(
              `${aliases.appointments}.price`,
              'appointmentPrice',
              `${aliases.appointments}.status NOT IN (:...approvedAppointmentStatuses)`,
            )
            .leftJoin(
              `${aliases.appointments}.assignments`,
              'assignment',
              `(${aliases.appointments}.status IN (:...approvedAppointmentStatuses) AND assignment.status = :approvedAssignmentStatus)`,
            )
            .leftJoin('assignment.price', 'assignmentPrice');
          return;
        }

        transactionQueryBuilder.leftJoin(`${this.entityAlias}.${alias}`, (aliases as any)[alias]);
      });
      if (order?.fee || order?.createdBy) {
        transactionQueryBuilder.offset(pageOptions.skip).limit(pageOptions.take);

        const [{ entities: transactions }, itemCount] = await Promise.all([
          transactionQueryBuilder.getRawAndEntities<TransactionEntity>(),
          transactionQueryBuilder.getCount(),
        ]);
        return new PaginateTransaction(transactions, { itemCount, pageOptions });
      }

      const [items, itemCount] = await transactionQueryBuilder
        .skip(pageOptions.skip)
        .take(pageOptions.take)
        .getManyAndCount();

      const pageMetaDto = new PageMetaDto({
        itemCount,
        pageOptions,
      });

      return new PaginateTransaction(items, pageMetaDto);
    } catch (error) {
      console.log('🚀 ~ TransactionService ~ error:', error);
      throw new ServerException({ error, logger: this._logger, serveMessage: TransactionException.GET_ERROR });
    }
  }

  private async _getLocationIds(currentUser: UserEntity, locationIds?: string[]): Promise<string[]> {
    const permittedLocationIds = await this.locationService.getPermittedLocationIds(currentUser.id);
    if (permittedLocationIds.length === 0) {
      return [];
    }

    if (!locationIds) {
      return permittedLocationIds;
    }

    // Filter payload permitted location
    return locationIds.filter((locationId) => permittedLocationIds.includes(locationId));
  }

  private _addAlias(
    aliases: Partial<Record<TransactionRelationKey, string>>,
    aliasOptions: Partial<Record<TransactionRelationKey, true>>,
  ) {
    return Object.keys(aliasOptions).forEach((option) => {
      (aliases as any)[option] = option;
    });
  }

  async searchELS(query: string): Promise<{ transactionIds: string[]; signatoryIds: string[] }> {
    const documents = await this.elsService.search({
      index: [TransactionEntity.elsIndex, UserEntity.elsIndex],
      body: {
        query: {
          bool: {
            should: [
              {
                multi_match: {
                  query,
                  type: 'phrase_prefix',
                  fields: ['reference', 'description'],
                },
              },
              {
                bool: {
                  should: [
                    {
                      match: {
                        fullName: query,
                      },
                    },
                    {
                      term: {
                        email: query,
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    });

    if (documents.length === 0) {
      return { transactionIds: [], signatoryIds: [] };
    }

    return documents.reduce<{ transactionIds: string[]; signatoryIds: string[] }>(
      (result, document) => {
        switch (document._index) {
          case TransactionEntity.elsIndex:
            result.transactionIds.push(document._id);
            break;
          case UserEntity.elsIndex:
            result.signatoryIds.push(document._id);
            break;
          default:
        }
        return result;
      },
      { transactionIds: [], signatoryIds: [] },
    );
  }

  private _addSortBy(params: {
    order: TransactionSortFields;
    aliases: Partial<Record<TransactionRelationKey, string>>;
    transactionQueryBuilder: SelectQueryBuilder<TransactionEntity>;
  }) {
    const { order, aliases, transactionQueryBuilder } = params;

    if (!order) {
      return;
    }

    Object.keys(order).forEach((orderKey) => {
      switch (orderKey) {
        case 'fee':
          this._addAlias(aliases, {
            appointments: true,
            appointmentAssignment: true,
          });

          // Calculate appointment fee by approved assignment price otherwise appointment price and by appointment type
          transactionQueryBuilder
            .setParameters({
              appointmentInPersonType: ScheduledNotaryType.IN_PERSON,
              appointmentRONType: ScheduledNotaryType.RON,
            })
            .addSelect(
              `SUM(
                CASE 
                WHEN ${aliases.appointments}.status IN (:...approvedAppointmentStatuses) THEN
                    CASE
                    WHEN ${aliases.appointments}.type = :appointmentInPersonType THEN assignmentPrice.notaryInPersonOffer
                    WHEN ${aliases.appointments}.type = :appointmentRONType THEN assignmentPrice.notaryRONOffer
                    ELSE 0
                    END
                ELSE
                    CASE
                    WHEN ${aliases.appointments}.type = :appointmentInPersonType THEN appointmentPrice.notaryInPersonOffer
                    WHEN ${aliases.appointments}.type = :appointmentRONType THEN appointmentPrice.notaryRONOffer
                    ELSE 0
                    END
                END
            )`,
              'sum_appointment_fee',
            )
            .addGroupBy(`${this.entityAlias}.id`)
            .addOrderBy('sum_appointment_fee', order.fee);
          break;
        case 'createdBy':
          this._addAlias(aliases, {
            createdBy: true,
          });

          // Sort by createdBy User's full name
          transactionQueryBuilder.addOrderBy(
            `${aliases.createdBy}.firstName || ${aliases.createdBy}.lastName`,
            order.createdBy,
          );
          break;
        default:
          transactionQueryBuilder.addOrderBy(`${this.entityAlias}.${orderKey}`, (order as any)[orderKey]);
      }
    });
  }

  // notify
  private async _sendCreateNotify(transaction: TransactionEntity): Promise<void> {
    const admins = await this._userService.find({ role: UserConstant.RoleType.ADMIN });
    const client = await this._userService.findById(transaction.createdBy as string);
    admins.forEach((admin) => {
      // notify
      this._notificationService.create({
        link: `/transaction/${transaction.id}`,
        receiver: admin.id,
        title: `${transaction.reference} - New transaction created`,
        description: `${client!.firstName} ${client!.lastName} created a transaction.`,
      });
      // email
      void this._sparkpostService.send(
        TRANSACTION.CREATE,
        admin.email,
        {
          transaction,
          username: admin.email || admin.firstName,
          url: `${this.myConfigService.data.feUrl}/transaction/${transaction.id}`,
        },
        EmailCategories.TRANSACTION,
        admin.emailDisable,
      );
    });
  }

  public async create(doc: DeepPartial<TransactionEntity>): Promise<TransactionEntity> {
    const user = getCurrentUser();

    const saveEntity = this.repository.create(doc);
    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    if (typeof doc.location !== 'string') {
      throw new BadRequestException(TransactionException.MUST_BELONG_TO_A_LOCATION);
    }

    const location = await this.locationService.findById(doc.location);
    if (!location) {
      throw new BadRequestException(generateException('Location', CommonException.NOT_FOUND));
    }

    saveEntity.returnShippingAddress = (doc.returnShippingAddress || location.address) as IAddress;
    saveEntity.returnShippingNumber = doc.returnShippingNumber! || location.number!;
    saveEntity.returnShippingAccount = (doc.returnShippingAccount ||
      location.returnShippingAccount) as IFedExShippingAccount;

    // Get price for transaction
    const transactionType = await this.transactionTypeService.findOne({
      id: saveEntity.transactionType,
    });
    if (!transactionType) {
      throw new BadRequestException(generateException('Transaction Type', CommonException.NOT_FOUND));
    }
    // Get price for transaction based on transaction type and service type
    const price = await this._priceService.getPriceByTransactionTypeId(transactionType.id);
    if (isEmpty(price)) {
      throw new BadRequestException(PriceException.CAN_NOT_GET_PRICE);
    }

    // Create transaction price as soon as the transaction is created
    const { notaryInPersonOffer, notaryRONOffer, systemRONFee, notaryFeePercentage, systemInPersonFee } = price;

    const transactionPrice = await this._priceService.create({
      notaryFeePercentage,
      systemInPersonFee,
      systemRONFee,
      notaryInPersonOffer: doc.notaryOffer || notaryInPersonOffer,
      notaryRONOffer: doc.notaryOffer || notaryRONOffer,
    });
    saveEntity.price = transactionPrice;

    void this._sendCreateNotify(saveEntity);
    const transaction = await this.repository.save(saveEntity as any);

    // Create logger
    void this.loggerService.create({
      transaction: transaction!.id,
      user: user.id,
      activityType: ActivityLogEnum.CREATED,
      details: {
        message: this.loggerService.generateActivityMessage({
          currentTransaction: transaction,
          subType: LogSubTypeEnum.CREATE_TRANSACTION,
        }),
      },
      type: LogTypeEnum.TRANSACTION,
    });

    return transaction;
  }

  /**
   * This function used in post-(cancelled transaction process)
   * Update all appointment status of transaction to (CANCELLED)
   * Send notify to client
   * @param transaction TransactionEntity
   */
  async postCancelledTransaction(transaction: TransactionEntity): Promise<void> {
    // cancel all appointment
    await this._appointmentService.updateManyEntityOneCondition(
      { transaction: transaction.id, status: In([AppointmentStatus.OPEN, AppointmentStatus.REQUESTED]) },
      {
        status: AppointmentStatus.CANCELLED,
      } as any,
    );
    // send notify to client
    const clients = (await this.findById(transaction.id, { relations: ['assigners'] }))!.assigners;
    const createdBy = await this._userService.findById(transaction.createdBy as string);
    if (!clients.some((assigner) => assigner.id === createdBy!.id)) {
      clients.push(createdBy!);
    }

    clients.forEach((client) => {
      this._notificationService.create({
        link: `/transaction/${transaction.id}`,
        receiver: client.id,
        title: `${transaction.reference} - Transaction cancelled`,
        subType: NotificationSubType.TRANSACTION_CANCELLED,
        description: '',
      });
      // email
      void this._sparkpostService.send(
        TRANSACTION.CANCELLED,
        client.email,
        {
          transaction,
          username: client.email || client.firstName,
          url: `${this.myConfigService.data.feUrl}/transaction/${transaction.id}`,
        },
        EmailCategories.TRANSACTION,
        client.emailDisable,
      );
    });
  }

  public async update(
    filter: FindConditions<TransactionEntity>,
    updatedDoc: DeepPartial<TransactionEntity>,
  ): Promise<TransactionEntity> {
    const user = getCurrentUser();
    const doc = await this.findOne(filter, { relations: ['price'] });
    if (!doc) {
      throw new BadRequestException('Transaction could not be found');
    }
    const isPaidPrevious = doc.isPaid;
    const previousTransactionTypeId = doc.transactionType;

    // check approved appointment if request update transactionType
    const isChangeTransactionType =
      updatedDoc.transactionType && previousTransactionTypeId !== updatedDoc.transactionType;
    // check transaction type before change
    if (updatedDoc.transactionType) {
      const createdByUser = await this._userService.findById(doc.createdBy as string);
      const { serviceTypes } = (await this.companyService.findById(createdByUser.companyId, {
        relations: ['serviceTypes'],
      })) as any;
      if (serviceTypes.length === 0) {
        throw new Error("Transaction type does not belong to user's company");
      }
      const transactionTypes = await this.transactionTypeService.find({
        serviceType: In(serviceTypes.map((serviceType: any) => serviceType.id)),
      });
      if (transactionTypes.findIndex((transactionType) => transactionType.id === updatedDoc.transactionType) < 0) {
        throw new Error("Transaction type does not belong to user's company");
      }
    }

    Object.keys(updatedDoc).forEach((key) => {
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    // Update assigner
    if (updatedDoc.assigners) {
      const assignerIds = updatedDoc.assigners.map((assigner) => assigner?.id);
      if (assignerIds.length > 0) {
        doc.assigners = await this._userService.find({
          id: In(assignerIds),
        } as any);
      }
    }

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    const transactionEntity = await this.repository.save(doc as any);

    // update appointment client's fee
    if (isChangeTransactionType || updatedDoc.notaryOffer) {
      const priceDoc = {
        notaryInPersonOffer: updatedDoc?.notaryOffer,
        notaryRONOffer: updatedDoc?.notaryOffer,
      };
      // Get price for transaction based on transaction type and service type
      if (!updatedDoc.notaryOffer) {
        const price = await this._priceService.getPriceByTransactionTypeId(updatedDoc!.transactionType!);
        if (isEmpty(price)) {
          throw new BadRequestException(PriceException.CAN_NOT_GET_PRICE);
        }
        const { notaryInPersonOffer, notaryRONOffer } = price;
        priceDoc.notaryInPersonOffer = notaryInPersonOffer;
        priceDoc.notaryRONOffer = notaryRONOffer;
      }
      const transactionPriceId = transactionEntity.price?.id as any;
      if (!transactionPriceId) {
        throw new BadRequestException(PriceException.CAN_NOT_GET_PRICE);
      }
      await this._priceService.update(
        {
          id: transactionPriceId,
        },
        priceDoc,
      );

      void this.loggerService.create({
        transaction: transactionEntity.id,
        user: user!.id,
        activityType: ActivityLogEnum.MODIFIED,
        details: {
          message: this.loggerService.generateActivityMessage({
            currentTransaction: transactionEntity,
            subType: LogSubTypeEnum.CHANGE_TRANSACTION_TYPE,
          }),
        },
        type: LogTypeEnum.TRANSACTION,
      });
    }

    // send notify when transaction id paid
    if (updatedDoc.isPaid && updatedDoc.isPaid !== isPaidPrevious) {
      void this.sendNotifyTransactionPaid(transactionEntity);
    }

    if (updatedDoc.status === TransactionStatusEnum.CANCELLED) {
      await this.postCancelledTransaction(transactionEntity);
    }

    return transactionEntity;
  }

  /**
   * Re-check all appointments of transaction\
   * If there are any (APPROVED, REQUESTED) appointments -> update transaction status (MATCHED)\
   * This function used every-time update appointment status
   * @param transactionId transaction_id
   * @returns TransactionEntity
   */
  async reUpdateStatus(transactionId: string) {
    // get transaction
    const transactionEntity = await this.findById(transactionId);

    // transaction already cancelled, closed, completed -> do nothing
    if (
      transactionEntity &&
      (transactionEntity.status === TransactionStatusEnum.CANCELLED ||
        transactionEntity.status === TransactionStatusEnum.CLOSED ||
        transactionEntity.status === TransactionStatusEnum.COMPLETED)
    ) {
      return transactionEntity;
    }

    // matched or approved appointments
    const assignedAppointments = await this._appointmentService.find({
      transaction: transactionId,
      status: In([AppointmentStatus.APPROVED, AppointmentStatus.REQUESTED]),
    });

    // update status
    const status = assignedAppointments.length > 0 ? TransactionStatusEnum.MATCHED : TransactionStatusEnum.ACTIVE;
    await this.update({ id: transactionId }, { status });

    transactionEntity!.status = status;
    return transactionEntity;
  }

  /**
   * get transaction's clients
   * @param transaction TransactionEntity
   * @returns UserEntity
   */
  async getClient(transaction: TransactionEntity) {
    const createdBy = (await this._userService.findById(transaction.createdBy as string))!;
    const { assigners } = (await this.findById(transaction.id, { relations: ['assigners'] })) as any;
    return { createdBy, assigners };
  }

  /**
   * send notify when transaction totally paid
   * @param transaction TransactionEntity
   */
  async sendNotifyTransactionPaid(transaction: TransactionEntity): Promise<void> {
    const { createdBy, assigners } = await this.getClient(transaction);
    const clients = [createdBy, ...assigners];

    clients.forEach((client) => {
      // notify
      this._notificationService.create({
        title: 'Transaction paid',
        subType: NotificationSubType.TRANSACTION_PAID,
        link: `/transaction/${transaction.id}`,
        receiver: client.id,
        description: `${transaction.reference} - totally paid`,
      });
      // email
      void this._sparkpostService.send(
        TRANSACTION.PAID,
        client.email,
        {
          reference: transaction.reference,
          description: transaction.description,
          username: client.email || client.firstName,
          url: `${this.myConfigService.data.feUrl}/transaction/${transaction.id}`,
        },
        EmailCategories.PAYMENT,
        client.emailDisable,
      );
    });
  }

  /**
   * This function used in case want to update many records with same condition (WHERE)
   * @param filter TransactionEntity
   * @param updatedDoc TransactionEntity
   * @returns UpdateResult
   */
  updateManyEntityOneCondition(
    filter: FindConditions<TransactionEntity>,
    updatedDoc: DeepPartial<TransactionEntity>,
  ): Promise<UpdateResult> {
    return this.repository.update(filter, updatedDoc as any);
  }

  /**
   * Throw error directly
   * 1. Only client can create transaction
   * 2. Super admin create, check:
   *   a. location (if provided) is same company
   *   b. assigner (if provided)
   *     - is same company
   *     - (if assigner is super admin) location must be null
   *     - (if assigner is Employee/LA) location required && assigner has perm at this location (client permission)
   * 3. Employee/LA create, check:
   *   a. require location
   *   b. check perm at above location (client permission)
   *   c. assigner (if provided)
   *     - is same company
   *     - assigner must be (Employee/LA)
   *     - check assigner's perm at location (client permission)
   * 4. Check transaction type belong to user's company
   * @param transaction TransactionInput
   * @param user UserEntity <Who create transaction>
   */
  async checkCreateTransactionPermission(
    transaction: DeepPartial<TransactionInput>,
    user: UserEntity,
    requiredCheck: {
      transactionType?: boolean;
    } = { transactionType: false },
  ): Promise<void> {
    // 1. Only client can create transaction
    if (user?.role !== RoleType.CLIENT) {
      throw new Error('Only client can create transaction');
    }
    // 2. Super admin create, check:
    if (user?.companyRole === CompanyRoleType.ADMIN) {
      // b. assigner (if provided)
      if (transaction.assigners) {
        // is same company
        const assigners = await this._userService.find({
          id: In(transaction.assigners.map((assigner) => assigner.id)),
        } as any);
        assigners.forEach((assigner) => {
          if (user.companyId !== assigner.companyId) {
            throw new Error('assigner (if provided) -> is same company');
          }
        });
        // (if assigner is Employee/LA) assigner must have (client permission)
        for (const assigner of assigners) {
          if (assigner.companyRole === CompanyRoleType.REGULAR) {
            if (
              !(await this.usersLocationsService.findOne({
                clientPermission: true,
                user: assigner.id,
              }))
            ) {
              throw new Error('Assigner has no access');
            }
          }
        }
      }
    }
    // 3. Employee/LA create, check:
    if (user?.companyRole === CompanyRoleType.REGULAR) {
      // b. check perm (client permission)
      const permission = await this.usersLocationsService.findOne({
        clientPermission: true,
        user: user.id,
      });
      if (!permission) {
        throw new Error('User has no access');
      }
      // c. assigner (if provided)
      if (transaction.assigners) {
        const assigners = await this._userService.find({
          id: In(transaction.assigners.map((assigner) => assigner.id)),
        } as any);
        assigners.forEach((assigner) => {
          // is same company
          if (user.companyId !== assigner.companyId) {
            throw new Error('assigner (if provided) -> is same company');
          }
          // assigner must be (Employee/LA)
          if (assigner.companyRole !== CompanyRoleType.REGULAR) {
            throw new Error('assigner must be (Employee/LA)');
          }
        });
        for (const assigner of assigners) {
          // check assigner's perm at location (client permission)
          if (
            !(await this.usersLocationsService.findOne({
              user: assigner.id,
              clientPermission: true,
            }))
          ) {
            throw new Error('Assigner has no access');
          }
        }
      }
    }
    // 4. Check transaction type belong to user's company
    if (requiredCheck.transactionType && !transaction.transactionType) {
      throw new Error('Transaction type required');
    }
    if (transaction.transactionType) {
      const { serviceTypes } = (await this.companyService.findById(user.companyId!, {
        relations: ['serviceTypes'],
      })) as any;
      if (serviceTypes.length === 0) {
        throw new Error("Transaction type dose not belong to user's company");
      }
      const transactionTypes = await this.transactionTypeService.find({
        serviceType: In(serviceTypes.map((serviceType: any) => serviceType.id)),
      });
      if (transactionTypes.findIndex((transactionType) => transactionType.id === transaction.transactionType) < 0) {
        throw new Error("Transaction type dose not belong to user's company");
      }
    }
  }

  /**
   * Throw error directly
   * @param user UserEntity <Who assign transaction>
   * @param filter FindConditions<TransactionEntity>
   * @param assigners UserEntity[]
   */
  async checkAssignTransactionPermission(
    filter: FindConditions<TransactionEntity>,
    assigners: DeepPartial<UserEntity>[],
  ): Promise<void> {
    const user = getCurrentUser();
    const transaction = await this.findOne(filter);
    if (!transaction) {
      throw new BadRequestException('Transaction could not be found');
    }
    transaction.assigners = assigners as UserEntity[];
    // re-use check create transaction
    await this.checkCreateTransactionPermission(transaction as unknown as DeepPartial<TransactionInput>, user);
  }

  /**
   * Throw error directly
   * @param filter FindConditions<TransactionEntity>
   * @param user UserEntity
   */
  async checkCancelTransaction(filter: FindConditions<TransactionEntity>, user: UserEntity): Promise<void> {
    const transaction = await this.findOne(filter);
    if (!transaction) {
      throw new Error('transaction not found');
    }
    const { createdBy, assigners } = await this.getClient(transaction);
    const clients = [createdBy, ...assigners];
    if (!clients.some((client) => client.id === user.id) && user.role !== RoleType.ADMIN) {
      throw new Error('Permission denied');
    }
    if (transaction.status !== TransactionStatusEnum.ACTIVE) {
      throw new Error("Transaction could not be cancelled, check transaction's status");
    }
  }

  async assignTransaction(transaction: string, assigner: string): Promise<TransactionEntity> {
    const transactionFound = (await this.findById(transaction, { relations: ['assigners'] }))!;
    const { assigners } = transactionFound;
    if (!assigners.some((existingAssigner: any) => existingAssigner.id === assigner)) {
      assigners.push({ id: assigner } as UserEntity);
      await this.repository.save(transactionFound as any);
      // transactionFound.assigners = assigners (dont need to)
    }
    transactionFound.assigners = null as any;

    // join chat room
    const appointments = await this._appointmentService.find({
      where: { transaction },
      relations: ['chatRoom'],
    });
    for (const appointment of appointments) {
      await this.chatRelationService.joinRoom(assigner, (appointment.chatRoom as ChatRoomEntity).id);
    }

    return transactionFound;
  }

  async removeAssignTransaction(transaction: string, assigner: string): Promise<TransactionEntity> {
    const transactionFound = (await this.findById(transaction, { relations: ['assigners'] }))!;
    const { assigners } = transactionFound;
    const newAssigners = assigners.filter((existingAssigner) => existingAssigner.id !== assigner);
    transactionFound.assigners = newAssigners;
    await this.repository.save(transactionFound as any);
    transactionFound.assigners = null as any;

    // leave chat room
    const appointments = await this._appointmentService.find({
      where: { transaction },
      relations: ['chatRoom'],
    });
    for (const appointment of appointments) {
      await this.chatRelationService.leaveRoom(assigner, (appointment.chatRoom as ChatRoomEntity).id);
    }

    return transactionFound;
  }

  async assignSignatories(signatories: UserEntity[], transactionId: string): Promise<TransactionEntity> {
    const transaction = await this.findOne({ id: transactionId }, { relations: ['signatories'] });
    if (!transaction) {
      throw new Error(generateException('Transaction', CommonException.NOT_FOUND));
    }
    const newTransactionSignatories = signatories?.filter(
      (newSignatory) =>
        !transaction!.signatories?.some((transactionSignatory) => newSignatory.id === transactionSignatory.id),
    );
    const isAssignSignatory = newTransactionSignatories?.length > 0 || !transaction.signatories;
    if (isAssignSignatory) {
      // In case: If the transaction has no signatories, all appointment signatories will be assigned.
      const updatedSignatories = newTransactionSignatories
        ? [...transaction!.signatories!, ...newTransactionSignatories]
        : signatories;

      return this.update({ id: transaction.id }, { signatories: updatedSignatories as any });
    }
    return transaction;
  }

  async disassociateSignatories(signatories: UserEntity[], transactionId: string): Promise<TransactionEntity> {
    const transaction = await this.findOne({ id: transactionId }, { relations: ['signatories'] });
    if (!transaction) {
      throw new Error(generateException('Transaction', CommonException.IS_NOT_VALID));
    }
    if (transaction?.signatories?.length) {
      return transaction;
    }
    const transactionSignatories = transaction?.signatories?.filter((signatory) =>
      signatories.some((removeSignatory) => removeSignatory.id === signatory.id),
    );
    return this.update(
      {
        id: transaction.id,
      },
      {
        signatories: transactionSignatories as any,
      },
    );
  }

  async checkValidSignatories(signatoryIds: string[]): Promise<UserEntity[]> {
    const signatories = await this._userService.find({
      id: In(signatoryIds),
    });
    const isInValidSignatories = signatories.length !== signatoryIds.length;
    if (isInValidSignatories) {
      throw new Error(generateException('Signatories', CommonException.ARE_NOT_VALID));
    }
    return signatories;
  }

  checkManageTransactionPermission(): void {
    const user = getCurrentUser();
    if (user?.role !== RoleType.CLIENT) {
      throw new Error(TransactionException.ONLY_CLIENT_MANAGE_TRANSACTION);
    }
  }

  createLoader() {
    return {
      resolveFieldTransaction: new DataLoader(async (transactionIds: string[]) => {
        const result = await this.repository.findByIds(transactionIds);
        const resultGroupBy = keyBy(result, 'id');
        return transactionIds.map((id) => {
          return resultGroupBy[id];
        });
      }),
      resolveFieldTransactionAssignment: new DataLoader(async (assignmentIds: string[]) => {
        const result = await this.repository
          .createQueryBuilder('transaction')
          .innerJoin('transaction.appointments', 'appointment')
          .innerJoin('appointment.assignments', 'assignment')
          .where('assignment.id IN (:...ids)', { ids: assignmentIds })
          .getMany();
        const resultGroupBy = keyBy(result, 'id');
        return assignmentIds.map((id) => {
          return resultGroupBy[id];
        });
      }),
    };
  }
}
