import { AbstractService } from '@common/abstract.service';
import { DocumentConstant, OrderConstant } from '@common/constants';
import {
  AppointmentConditionField,
  AppointmentDocumentStatus,
  AppointmentEvent,
  AppointmentStatus,
  AutoAssignStatus,
} from '@common/constants/appointment.constant';
import { AssignmentStatus } from '@common/constants/assignment.constant';
import { FORMAT_FULL_DATE_DISPLAY } from '@common/constants/date';
import { SubType } from '@common/constants/document.constant';
import { EmailCategories } from '@common/constants/email.constant';
import { mockTestValidateShippingAccount } from '@common/constants/fedex.constant';
import { InvoiceType } from '@common/constants/invoice.constant';
import { ActivityLogEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { NotificationSubType } from '@common/constants/notification.constant';
import { DEFAULT_TRANSACTION_APPOINTMENT_DURATION, ScheduledNotaryType } from '@common/constants/transaction.constant';
import { APPOINTMENT } from '@common/constants/url.constant';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { PageOptionsDto } from '@common/dto/PageOptionsDto';
import { CommonException, FileException, PriceException, TransactionException, UserException } from '@common/errors';
import { AppointmentException } from '@common/errors/appointment.exception';
import { formatAddress } from '@common/utils/address';
import { generateException } from '@common/utils/error.utils';
import { getCoordinate, getDistance } from '@common/utils/geo.utils';
import { getCurrentUser } from '@common/utils/request-context';
import { extractNumberFromString } from '@common/utils/string.utils';
import { ServerException } from '@exceptions/server.exception';
import { ShippingServiceTypeEnum } from '@interfaces/IFedEx';
import AssignmentService from '@modules/assignment/assignment.service';
import ChatRelationEntity from '@modules/chatRelation/chatRelation.entity';
import ChatRelationService from '@modules/chatRelation/chatRelation.service';
import ChatRoomEntity from '@modules/chatRoom/chatRoom.entity';
import ChatRoomService from '@modules/chatRoom/chatRoom.service';
import CompanyEntity from '@modules/company/company.entity';
import CompanyService from '@modules/company/company.service';
import DocumentEntity from '@modules/document/document.entity';
import DocumentService from '@modules/document/document.service';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import InvoiceEntity from '@modules/invoice/invoice.entity';
import InvoiceService from '@modules/invoice/invoice.service';
import InvoiceDetailEntity from '@modules/invoiceDetail/invoiceDetail.entity';
import InvoiceDetailService from '@modules/invoiceDetail/invoiceDetail.service';
import LocationEntity from '@modules/location/location.entity';
import LoggerService from '@modules/logger/logger.service';
import NotaryUploadDocumentService from '@modules/notaryUploadDocument/notaryUploadDocument.service';
import NotificationService from '@modules/notification/notification.service';
import PriceEntity from '@modules/price/price.entity';
import PriceService from '@modules/price/price.service';
import { REDIS_CLIENT } from '@modules/redis/redis.constants';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import TransactionTypeEntity from '@modules/transactionType/transactionType.entity';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { FedExService } from '@shared/services/fedEx.service';
import { SparkpostService } from '@shared/services/sparkpost.service';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import { Redis } from 'ioredis';
import isEmpty from 'lodash/isEmpty';
import keyBy from 'lodash/keyBy';
import omit from 'lodash/omit';
import sortBy from 'lodash/sortBy';
import moment from 'moment';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import {
  Connection,
  DeepPartial,
  DeleteResult,
  FindConditions,
  FindManyOptions,
  In,
  QueryRunner,
  Repository,
  UpdateResult,
} from 'typeorm';

import AppointmentEntity from './appointment.entity';
import AppointmentArgs from './dto/AppointmentArgs';
import AppointmentInput from './dto/AppointmentInput';
import AppointmentSortFields from './dto/AppointmentSortFields';
import { CreateAppointmentInput } from './dto/create-appointment.input';
import { UpdateAppointmentInput } from './dto/update-appointment.input';

@Injectable()
export default class AppointmentService extends AbstractService<AppointmentEntity> {
  private readonly _logger = new Logger(AppointmentService.name);

  constructor(
    @InjectRepository(AppointmentEntity)
    public readonly appointmentRepository: Repository<AppointmentEntity>,
    @InjectRepository(UserEntity)
    private readonly _userRepository: Repository<UserEntity>,
    @InjectRepository(TransactionEntity)
    private readonly _transactionRepository: Repository<TransactionEntity>,
    private readonly _notificationService: NotificationService,
    private readonly _sparkpostService: SparkpostService,
    private readonly myConfigService: MyConfigService,
    @Inject(forwardRef(() => TransactionService))
    public readonly transactionService: TransactionService,
    @InjectRepository(TransactionTypeEntity)
    private readonly _transactionTypeRepository: Repository<TransactionTypeEntity>,
    private readonly _assignmentService: AssignmentService,
    @Inject(forwardRef(() => UserService))
    public readonly userService: UserService,
    @Inject(forwardRef(() => InvoiceService))
    private readonly _invoiceService: InvoiceService,
    private readonly _invoiceDetailService: InvoiceDetailService,
    @Inject(REDIS_CLIENT) private readonly _redisClient: Redis,
    @Inject(forwardRef(() => DocumentService))
    public readonly documentService: DocumentService,
    @Inject(forwardRef(() => FileService))
    public readonly fileService: FileService,
    public readonly usersLocationsService: UsersLocationsService,
    public readonly loggerService: LoggerService,
    @Inject(forwardRef(() => ChatRoomService))
    public readonly chatRoomService: ChatRoomService,
    public readonly chatRelationService: ChatRelationService,
    public readonly elsService: ElasticsearchService,
    public readonly fedExService: FedExService,
    public readonly companyService: CompanyService,
    private readonly _eventEmitter: EventEmitter2,
    private readonly _priceService: PriceService,
    @Inject(forwardRef(() => NotaryUploadDocumentService))
    private readonly _notaryUploadDocumentService: NotaryUploadDocumentService,
    @InjectRepository(ChatRelationEntity)
    public readonly _chatRelationRepository: Repository<ChatRelationEntity>,
    private readonly connection: Connection,
  ) {
    super(appointmentRepository);
  }

  get chatRelationRepository() {
    return this._chatRelationRepository;
  }

  getNotaryOfTrans(transactionId: string): Promise<UserEntity[]> {
    return this._userRepository
      .createQueryBuilder('user')
      .innerJoin('user.appointments', 'appointment')
      .where('appointment.transaction = :transactionId', { transactionId })
      .getMany();
  }

  getTransOfNotary(notaryId: string): Promise<TransactionEntity[]> {
    return this._transactionRepository
      .createQueryBuilder('transaction')
      .innerJoin('transaction.appointments', 'appointment')
      .where('appointment.notary = :notaryId', { notaryId })
      .getMany();
  }

  private async _sendNotify(appointment: AppointmentEntity, creator: UserEntity): Promise<void> {
    const admins = await this._userRepository.find({ where: { role: RoleType.ADMIN } });

    admins.forEach((admin) => {
      void this._notificationService.create({
        link: `/appointments?new=true&priorityId=${appointment.id}&detail=true&tab=all`,
        receiver: admin.id,
        title: 'New appointment created',
        description: `${creator.fullName} created an appointment.`,
      });

      void this._sparkpostService.send(
        APPOINTMENT.CREATE,
        admin.email,
        {
          username: admin.email || admin.firstName,
          appointment,
          url: `${this.myConfigService.data.feUrl}/appointments?new=true&priorityId=${
            appointment.id
          }&detail=true&tab=all`,
        },
        EmailCategories.APPOINTMENT,
        admin.emailDisable,
      );
    });
  }

  /**
   * when client create appointment -> trigger action create invoice
   * @param appointment AppointmentEntity
   * @returns InvoiceDetailEntity
   */
  async createClientInvoice(appointment: AppointmentEntity): Promise<InvoiceEntity> {
    const transaction = await this.transactionService.findById(appointment.transaction);
    const { createdBy } = await this.transactionService.getClient(transaction!);
    if (!createdBy.companyId) {
      throw new Error('User has not setup company yet');
    }
    // create invoice
    return this._invoiceService.create({
      type: InvoiceType.CLIENT,
      company: createdBy.companyId,
      transaction: appointment.transaction,
      appointmentDate: appointment.date.toString(),
    });
  }

  async createClientInvoiceDetail(appointment: AppointmentEntity): Promise<InvoiceDetailEntity> {
    const transaction = await this.transactionService.findById(appointment.transaction);
    const { createdBy } = await this.transactionService.getClient(transaction!);
    if (!createdBy.companyId) {
      throw new Error('User has not setup company yet');
    }
    // create invoice
    const invoice = await this._invoiceService.create({
      type: InvoiceType.CLIENT,
      company: createdBy.companyId,
      transaction: appointment.transaction,
      appointmentDate: appointment.date.toString(),
    });
    const fee = await this._priceService.calculateInvoicePrice(appointment);
    // create invoice detail assign appointment
    return this._invoiceDetailService.create({
      appointment: appointment.id,
      invoice: invoice.id,
      fee: fee.clientFee,
    });
  }

  /**
   * when notary accept appointment -> trigger action create invoice
   * @param appointment AppointmentEntity
   * @returns InvoiceDetailEntity
   */
  async createNotaryInvoice(appointment: AppointmentEntity): Promise<InvoiceEntity> {
    return this._invoiceService.create({
      type: InvoiceType.NOTARY,
      notary: appointment.notary,
      transaction: appointment.transaction,
      appointmentDate: appointment.date.toString(),
    });
  }

  async createNotaryInvoiceDetail(appointment: AppointmentEntity): Promise<InvoiceDetailEntity> {
    const fee = await this._priceService.calculateInvoicePrice(appointment);
    const invoice = await this._invoiceService.create({
      type: InvoiceType.NOTARY,
      notary: appointment.notary,
      transaction: appointment.transaction,
      appointmentDate: appointment.date.toString(),
    });
    return this._invoiceDetailService.create({
      invoice: invoice.id,
      appointment: appointment.id,
      fee: fee.notaryFee,
    });
  }

  async checkCreateOrUpdateDocuments(
    appointment: AppointmentEntity,
    fileIds?: string[],
    scannedFileIds?: string[],
    labelFileIds?: string[],
  ): Promise<void> {
    let oldFileIds: string[] = [],
      oldScannedFileIds: string[] = [],
      oldLabelFileIds: string[] = [];
    const transaction = await this.transactionService.findById(appointment.transaction);
    const docs = await this.documentService.find({ where: { transaction: transaction!.id }, relations: ['files'] });
    docs.forEach((d) => {
      if (d.subType === DocumentConstant.SubType.COMMON) {
        oldFileIds = [...oldFileIds, ...(d?.files || []).map((f) => f.id)];
      }
      if (d.subType === DocumentConstant.SubType.SCANNED) {
        oldScannedFileIds = [...oldScannedFileIds, ...(d?.files || []).map((f) => f.id)];
      }
      if (d.subType === DocumentConstant.SubType.SHIPPING_LABEL) {
        oldLabelFileIds = [...oldLabelFileIds, ...(d?.files || []).map((f) => f.id)];
      }
    });
    const totalFileIds = [
      ...(fileIds || oldFileIds),
      ...(scannedFileIds || oldScannedFileIds),
      ...(labelFileIds || oldLabelFileIds),
    ];
    appointment.files = totalFileIds.map(
      (id) =>
        ({
          id,
        }) as FileEntity,
    );
    await this.repository.save(appointment as any);
  }

  /**
   * Get all users related to appointment (createdBy, assigners, notary)
   * @param appointment AppointmentEntity
   * @param transaction TransactionEntity
   * @returns UserEntity[]
   */
  async getClientsRelateAppointment(
    appointment: AppointmentEntity,
    transaction?: TransactionEntity,
  ): Promise<UserEntity[]> {
    if (!transaction) {
      transaction = await this.transactionService.findById(appointment.transaction, {
        relations: ['assigners', 'createdBy', 'location'],
      });
    }

    const isSigCreateAppointment = !!appointment.signatoryTransactionType;
    // If Signatory create appointment -> Only Signatory and Notary in the chatroom
    if (isSigCreateAppointment) {
      const signatoriesAndNotaries = appointment.signatories;
      const hasNotaryAppointment =
        appointment.status === AppointmentStatus.APPROVED || appointment.status === AppointmentStatus.COMPLETED;

      if (hasNotaryAppointment && appointment.notary) {
        const notary = await this.userService.findById(appointment.notary);
        signatoriesAndNotaries.push(notary!);
      }

      return signatoriesAndNotaries;
    }
    // default is assigners
    const relatedClients = transaction!.assigners;
    // include createdBy
    const createdBy = transaction!.createdBy as UserEntity;
    if (createdBy.companyRole !== CompanyRoleType.ADMIN) {
      if (transaction!.location) {
        // check this user is still have permission at location
        const location = transaction!.location as LocationEntity;
        const restUsers = await this.usersLocationsService.getUserBelongToLocation(
          [location.id],
          relatedClients.map((u) => u.id),
        );
        if (restUsers.some((ru) => ru.id === createdBy.id)) {
          // include createdBy user
          relatedClients.push(createdBy);
        }
      } else {
        relatedClients.push(createdBy); // not specify location for transaction
      }
    }
    // include signatory
    if (appointment.signatories.length > 0) {
      relatedClients.concat(appointment.signatories);
    }
    // include notary
    if (
      (appointment.status === AppointmentStatus.APPROVED || appointment.status === AppointmentStatus.COMPLETED) &&
      appointment.notary
    ) {
      const notary = await this.userService.findById(appointment.notary);
      relatedClients.push(notary!);
    }
    return relatedClients;
  }

  /**
   * Throw error directly
   * Check create appointment condition and permission
   * @param doc AppointmentInput
   * @param user UserEntity
   */
  async checkCreateAppointment(doc: DeepPartial<AppointmentInput>): Promise<void> {
    const user = getCurrentUser();
    if (!doc.transaction) {
      throw new Error(generateException('Transaction', CommonException.REQUIRED));
    }
    const transaction = await this.transactionService.findById(doc.transaction, { relations: ['assigners'] });
    if (!transaction) {
      throw new Error(generateException('Transaction', CommonException.NOT_FOUND));
    }
    if (!transaction.assigners.some((assigner) => assigner.id === user.id) && transaction.createdBy !== user.id) {
      throw new Error(TransactionException.USER_IS_NOT_IN_CHARGE);
    }
  }

  /**
   * Check if user has permission to manage transaction
   * @param transactionId
   * @param userId
   */
  async verifyTransactionPermission(
    transaction: Pick<TransactionEntity, 'assigners' | 'createdBy'>,
    userId: string,
  ): Promise<void> {
    const { createdBy, assigners } = transaction;
    const transactionOwnerId = createdBy as string;
    const assignerIds = assigners.map((assigner) => assigner.id);
    const isTransactionForbidden = transactionOwnerId !== userId && !assignerIds.includes(userId);

    if (isTransactionForbidden) {
      throw new ForbiddenException(CommonException.PERMISSION_DENIED);
    }
  }

  verifyManagePermission(role: RoleType, isSignatoryCreated?: boolean) {
    const isSignatoryForbidden = role === RoleType.SIGNATORY && !isSignatoryCreated;
    if (role === RoleType.NOTARY || isSignatoryForbidden) {
      throw new ForbiddenException(CommonException.PERMISSION_DENIED);
    }
  }

  // create
  public async create(doc: DeepPartial<AppointmentInput>, user?: UserEntity): Promise<AppointmentEntity> {
    const { fileIds, scannedFileIds, labelFileIds, ...createdDoc } = doc;
    const saveEntity = this.appointmentRepository.create(createdDoc);
    const isSigCreateAppointment = !!saveEntity.signatoryTransactionType;

    if (!user) {
      throw new BadRequestException(generateException('User', CommonException.REQUIRED));
    }

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    // assign signatories
    if (doc.signatoryIds) {
      const signatories = await this._userRepository.findByIds(doc.signatoryIds);
      if (!signatories || doc.signatoryIds.length !== signatories.length) {
        throw new BadRequestException(generateException('Signatories', CommonException.ARE_NOT_VALID));
      }
      saveEntity.signatories = signatories;
    }

    const transaction = await this.transactionService.findById(saveEntity.transaction, {
      relations: ['assigners', 'createdBy', 'location', 'transactionType', 'price'],
    });

    const signatoryTransactionType = await this._transactionTypeRepository.findOne({
      id: saveEntity.signatoryTransactionType,
    });
    if (!signatoryTransactionType && isSigCreateAppointment) {
      throw new BadRequestException(generateException('Signatory transaction type', CommonException.IS_NOT_VALID));
    }
    // Get price for appointment based on transaction price
    const price = isSigCreateAppointment
      ? await this._priceService.getPriceByTransactionTypeId(signatoryTransactionType!.id)
      : transaction.price;

    if (isEmpty(price)) {
      throw new BadRequestException(PriceException.CAN_NOT_GET_PRICE);
    }
    // Create appointment price
    const { notaryRONOffer, notaryFeePercentage, notaryInPersonOffer, systemInPersonFee, systemRONFee } = price;
    const appointmentPrice = await this._priceService.create({
      notaryFeePercentage,
      systemInPersonFee,
      systemRONFee,
      notaryRONOffer: doc.notaryOffer || notaryRONOffer,
      notaryInPersonOffer: doc.notaryOffer || notaryInPersonOffer,
    });
    saveEntity.price = appointmentPrice;
    // Set duration based on transaction type
    const transactionType = transaction!.transactionType as unknown as TransactionTypeEntity;
    // in case : signatory is appointment creator
    const transactionTypeConfig = isSigCreateAppointment
      ? signatoryTransactionType!.configs[ScheduledNotaryType.IN_PERSON]
      : transactionType?.configs[doc.type || ScheduledNotaryType.IN_PERSON];

    saveEntity.duration = transactionTypeConfig?.duration || DEFAULT_TRANSACTION_APPOINTMENT_DURATION;
    // create chatroom
    const chatRoom = await this.chatRoomService.create(new ChatRoomEntity() as any);
    saveEntity.chatRoom = { id: chatRoom.id };

    // create appointment
    const appointment = await this.appointmentRepository.save(saveEntity);

    // add signatories to transaction as soon as appointment's created
    if (doc.signatoryIds) {
      await this.transactionService.assignSignatories(appointment!.signatories, transaction.id);
    }

    // add people to chatroom
    const relatedClients = await this.getClientsRelateAppointment(appointment, transaction);
    if (relatedClients.length > 0) {
      for (const client of relatedClients) {
        await this.chatRelationService.joinRoom(client.id, chatRoom.id);
      }
    }

    if (isSigCreateAppointment) {
      return appointment;
    }
    //  create logger
    void this.loggerService.create({
      transaction: appointment.transaction,
      user: user.id,
      activityType: ActivityLogEnum.CREATED,
      details: {
        message: this.loggerService.generateActivityMessage({
          currentAppointment: appointment,
          currentTransaction: transaction,
          subType: LogSubTypeEnum.CREATE_APPOINTMENT,
        } as any) as any,
      },
      type: LogTypeEnum.APPOINTMENT,
    });
    // check and create document
    await this.checkCreateOrUpdateDocuments(
      appointment,
      (fileIds as any) || [],
      (scannedFileIds as any) || [],
      (labelFileIds as any) || [],
    );
    void this.logActivityLinkFiles([], (fileIds as any) || [], user, appointment, transaction);
    void this._sendNotify(appointment, user);

    return appointment;
  }

  /**
   * Create appointment
   * @param doc Appointment input data
   * @param user Current user
   * @returns Created appointment entity
   */
  async add(input: CreateAppointmentInput): Promise<AppointmentEntity> {
    try {
      const user = getCurrentUser();
      this.verifyManagePermission(user.role, input.isSignatoryCreated);

      // Signatory creation does not require manage permission
      if (input.isSignatoryCreated) {
        return await this.createSignatoryAppointment(input);
      }

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { signatoryIds, transactionId, fileIds, notaryOffer, transactionTypeId, isSignatoryCreated, ...restInput } =
        input;

      await this.validateSignatoryIds(signatoryIds);

      if (fileIds) {
        await this.validateFileIds(fileIds);
      }

      const transaction = await this._transactionRepository
        .createQueryBuilder('transaction')
        .select([
          'transaction.id',
          'transaction.createdBy',
          'assigner.id',
          'transactionType.id',
          'transactionType.configs',
          'signatory.id',
        ])
        .innerJoinAndSelect('transaction.price', 'price')
        .innerJoin('transaction.transactionType', 'transactionType')
        .leftJoin('transaction.signatories', 'signatory')
        .leftJoin('transaction.assigners', 'assigner')
        .where('transaction.id = :transactionId', { transactionId })
        .getOne();

      if (!transaction) {
        throw new BadRequestException(TransactionException.NOT_FOUND);
      }

      const { price: transactionPrice, transactionType, createdBy, assigners, signatories } = transaction;
      const transactionOwnerId = createdBy as string;
      const assignerIds = assigners.map((assigner) => assigner.id);
      const isTransactionForbidden = transactionOwnerId !== user.id && !assignerIds.includes(user.id);

      if (isTransactionForbidden) {
        throw new ForbiddenException(CommonException.PERMISSION_DENIED);
      }

      const { duration } = (transactionType as unknown as TransactionTypeEntity).configs[restInput.type];

      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        const price = queryRunner.manager.create(PriceEntity, {
          notaryInPersonOffer: transactionPrice.notaryInPersonOffer,
          systemInPersonFee: transactionPrice.systemInPersonFee,
          notaryRONOffer: transactionPrice.notaryRONOffer,
          systemRONFee: transactionPrice.systemRONFee,
          notaryFeePercentage: transactionPrice.notaryFeePercentage,
        });
        const chatRoom = queryRunner.manager.create(ChatRoomEntity, {});
        await Promise.all([queryRunner.manager.save(price), queryRunner.manager.save(chatRoom)]);

        const appointment = queryRunner.manager.create(AppointmentEntity, {
          ...restInput,
          signatories: signatoryIds.map((id) => ({ id })),
          files: fileIds?.map((id) => ({ id })),
          transaction: transactionId,
          duration,
          price,
          chatRoom,
        });

        await queryRunner.manager.save(appointment);

        // Update new signatories to transaction
        const transactionSignatoryIds = signatories?.map((signatory) => signatory.id) ?? [];
        const newTransactionSignatoryIds = Array.from(new Set([...transactionSignatoryIds, ...signatoryIds]));
        if (transactionSignatoryIds.length !== newTransactionSignatoryIds.length) {
          await queryRunner.manager.save(TransactionEntity, {
            id: transactionId,
            signatories: newTransactionSignatoryIds.map((id) => ({ id })),
          });
        }
        // Assign related users to chat room
        const members = [...new Set([transactionOwnerId, ...assignerIds])];
        const chatMembers = [...members, ...signatoryIds].map((memberId) => ({
          user: memberId,
          chatRoom: chatRoom.id,
        }));
        const chatRelations = queryRunner.manager.create(ChatRelationEntity, chatMembers);
        await queryRunner.manager.save(chatRelations);

        await queryRunner.commitTransaction();

        //TODO: Check logic of these functions
        void this.logActivityLinkFiles([], (fileIds as any) || [], user, appointment, transaction);
        void this._sendNotify(appointment, user);

        return appointment;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
    } catch (error) {
      throw new ServerException({
        error,
        logger: this._logger,
        serveMessage: AppointmentException.CREATE_ERROR,
      });
    }
  }

  async createSignatoryAppointment(input: CreateAppointmentInput): Promise<AppointmentEntity> {
    const { signatoryIds, transactionTypeId, fileIds, notaryOffer, ...restPayload } = input;
    const user = getCurrentUser();

    if (user.role !== RoleType.SIGNATORY) {
      throw new ForbiddenException(CommonException.PERMISSION_DENIED);
    }

    await this.validateSignatoryIds(signatoryIds);

    const transactionType = await this._transactionTypeRepository.findOne({
      id: transactionTypeId,
    });
    if (!transactionType) {
      throw new BadRequestException('Transaction type is invalid');
    }

    const { duration } = transactionType.configs[ScheduledNotaryType.IN_PERSON];
    const systemPrice = await this._priceService.getPriceByTransactionTypeId(transactionType.id);

    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const price = queryRunner.manager.create(PriceEntity, {
        ...systemPrice,
        notaryRONOffer: notaryOffer,
        notaryInPersonOffer: notaryOffer,
      });
      const chatRoom = queryRunner.manager.create(ChatRoomEntity, {});
      await Promise.all([queryRunner.manager.save(price), queryRunner.manager.save(chatRoom)]);

      const appointment = queryRunner.manager.create(AppointmentEntity, {
        ...restPayload,
        signatoryTransactionType: transactionType.id,
        signatories: signatoryIds.map((id) => ({ id })),
        files: fileIds?.map((id) => ({ id })),
        duration,
        price,
        chatRoom,
      });

      await queryRunner.manager.save(appointment);

      // Assign signatories to chat room
      const chatMembers = signatoryIds.map((signatoryId) => ({
        user: signatoryId,
        chatRoom: chatRoom.id,
      }));
      const chatRelations = queryRunner.manager.create(ChatRelationEntity, chatMembers);
      await queryRunner.manager.save(chatRelations);

      await queryRunner.commitTransaction();
      return appointment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  // create many
  public async createMany(docs: AppointmentEntity[], user?: UserEntity): Promise<AppointmentEntity[]> {
    const results: AppointmentEntity[] = [];
    for (const doc of docs) {
      results.push(await this.create(doc as any, user));
    }
    return results as any;
  }

  async edit(input: UpdateAppointmentInput): Promise<AppointmentEntity> {
    try {
      const user = getCurrentUser();
      this.verifyManagePermission(user.role, input.isSignatoryCreated);

      if (input.isSignatoryCreated) {
        return await this.updateSignatoryAppointment(input);
      }

      const queryBuilder = this.createQueryBuilder('appointment')
        .setParameters({
          id: input.id,
        })
        .addSelect(['transaction.id', 'transaction.createdBy', 'assigner.id'])
        .innerJoin('appointment.transaction', 'transaction')
        .leftJoin('transaction.assigners', 'assigner')
        .where('appointment.id = :id');

      const { fileIds, signatoryIds } = input;

      if (signatoryIds) {
        queryBuilder
          .addSelect([
            'signatory.id',
            'chatroom.id',
            'chatRelation.id',
            'user.id',
            'user.role',
            'transactionSignatory.id',
          ])
          .leftJoin('transaction.signatories', 'transactionSignatory')
          .innerJoin('appointment.signatories', 'signatory')
          .innerJoin('appointment.chatRoom', 'chatroom')
          .leftJoin('chatroom.chatRelations', 'chatRelation')
          .leftJoin('chatRelation.user', 'user', 'user.role = :signatoryRole', { signatoryRole: RoleType.SIGNATORY });
      }

      const appointment = await queryBuilder.getOne();

      if (!appointment) {
        throw new BadRequestException(AppointmentException.NOT_FOUND);
      }

      if (appointment.status === AppointmentStatus.COMPLETED) {
        throw new BadRequestException(AppointmentException.UPDATE_NOT_ALLOWED);
      }

      const transaction = appointment.transaction as unknown as TransactionEntity;
      this.verifyTransactionPermission(transaction, user.id);

      if (fileIds) {
        await this.validateFileIds(fileIds);
        appointment.files = fileIds.map((fileId) => ({ id: fileId }) as FileEntity);
      }

      if (signatoryIds) {
        await this.validateSignatoryIds(signatoryIds);
        appointment.signatories = signatoryIds.map((signatoryId) => ({ id: signatoryId }) as UserEntity);
      }

      const queryRunner = this.connection.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      try {
        const updatedAppointment = this.repository.merge(appointment, input);

        // Assign related users to chat room
        if (signatoryIds) {
          await this.updateChatRoomRelations({
            chatRoom: appointment.chatRoom as ChatRoomEntity,
            signatoryIds,
            queryRunner,
          });

          // Update new signatories to transaction
          const transactionSignatoryIds = transaction.signatories?.map((signatory) => signatory.id) ?? [];
          const newTransactionSignatoryIds = Array.from(new Set([...transactionSignatoryIds, ...signatoryIds]));
          if (transactionSignatoryIds.length !== newTransactionSignatoryIds.length) {
            await queryRunner.manager.save(TransactionEntity, {
              id: transaction.id,
              signatories: newTransactionSignatoryIds.map((id) => ({ id })),
            });
          }
        }

        await queryRunner.manager.save(updatedAppointment);
        await queryRunner.commitTransaction();

        return updatedAppointment;
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }
    } catch (error) {
      throw new ServerException({
        error,
        logger: this._logger,
        serveMessage: AppointmentException.UPDATE_ERROR,
      });
    }
  }

  async updateSignatoryAppointment(input: UpdateAppointmentInput) {
    const user = getCurrentUser();

    if (user.role !== RoleType.SIGNATORY) {
      throw new ForbiddenException(CommonException.PERMISSION_DENIED);
    }

    const queryBuilder = this.createQueryBuilder('appointment')
      .setParameters({
        id: input.id,
      })
      .where('appointment.id = :id');

    const { fileIds, signatoryIds, notaryOffer } = input;

    if (signatoryIds) {
      queryBuilder
        .addSelect(['signatory.id', 'chatroom.id', 'chatRelation.id', 'user.id', 'user.role'])
        .innerJoin('appointment.signatories', 'signatory')
        .innerJoin('appointment.chatRoom', 'chatroom')
        .leftJoin('chatroom.chatRelations', 'chatRelation')
        .leftJoin('chatRelation.user', 'user', 'user.role = :signatoryRole', { signatoryRole: RoleType.SIGNATORY });
    }

    if (notaryOffer) {
      queryBuilder.addSelect(['price.id']).innerJoin('appointment.price', 'price');
    }

    const appointment = await queryBuilder.getOne();

    if (!appointment) {
      throw new BadRequestException(AppointmentException.NOT_FOUND);
    }

    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new BadRequestException(AppointmentException.UPDATE_NOT_ALLOWED);
    }

    if (fileIds) {
      await this.validateFileIds(fileIds);

      appointment.files = fileIds.map((fileId) => ({ id: fileId }) as FileEntity);
    }

    if (signatoryIds) {
      await this.validateSignatoryIds(signatoryIds);

      appointment.signatories = signatoryIds.map((signatoryId) => ({ id: signatoryId }) as UserEntity);
    }

    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const updatedAppointment = this.repository.merge(appointment, input);

      if (input.notaryOffer) {
        await queryRunner.manager.update(
          PriceEntity,
          {
            id: updatedAppointment.price.id,
          },
          {
            notaryRONOffer: input.notaryOffer,
            notaryInPersonOffer: input.notaryOffer,
          },
        );
      }

      // Assign related users to chat room
      if (signatoryIds) {
        await this.updateChatRoomRelations({
          chatRoom: appointment.chatRoom as ChatRoomEntity,
          signatoryIds,
          queryRunner,
        });
      }

      await queryRunner.manager.save(updatedAppointment);
      await queryRunner.commitTransaction();

      return updatedAppointment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async updateChatRoomRelations({
    chatRoom,
    signatoryIds,
    queryRunner,
  }: {
    chatRoom: ChatRoomEntity;
    signatoryIds: string[];
    queryRunner: QueryRunner;
  }) {
    // Find relations to remove (users no longer in signatoryIds)
    const relationsToRemove = chatRoom.chatRelations
      .filter((relation) => !!relation.user && !signatoryIds.includes((relation.user as UserEntity)?.id))
      .map((relation) => relation.id);

    // Find new signatoryIds not already present
    const existingUserIds = new Set(chatRoom.chatRelations.map((relation) => (relation.user as UserEntity)?.id));
    const newUserIds = signatoryIds.filter((id) => !existingUserIds.has(id));

    // Remove outdated relations
    if (relationsToRemove.length > 0) {
      await queryRunner.manager.delete(ChatRelationEntity, { id: In(relationsToRemove) });
    }

    if (newUserIds.length === 0) {
      return;
    }

    // Create new chat relations
    const newRelations = newUserIds.map((userId) => ({
      user: userId,
      chatRoom: chatRoom.id,
    }));

    const chatRelations = queryRunner.manager.create(ChatRelationEntity, newRelations);
    await queryRunner.manager.save(chatRelations);
  }

  async validateFileIds(fileIds: string[]) {
    const fileCount = await this.fileService.fileRepository.count({
      where: { id: In(fileIds) },
    });

    if (fileIds.length !== fileCount) {
      throw new BadRequestException(FileException.FILES_ARE_NOT_VALID);
    }
  }

  async validateSignatoryIds(signatoryIds: string[]) {
    const signatoryCount = await this._userRepository.count({
      where: { id: In(signatoryIds), role: RoleType.SIGNATORY },
    });

    if (signatoryIds.length !== signatoryCount) {
      throw new BadRequestException(UserException.SIGNATORY_IDS_ARE_INVALID);
    }
  }

  getSpecialOrders = (orderInput: AppointmentSortFields): any => {
    if (typeof orderInput.location === 'string') {
      const orderValue = orderInput.location;
      delete (orderInput as any).location;
      return {
        "appointment.address ->'state'": {
          order: orderValue,
          nulls: 'NULLS LAST',
        },
      };
    }
    return {};
  };

  // find
  // find with page
  public async findAndCountWithCondition(
    options: FindManyOptions<AppointmentArgs>,
    query?: string,
  ): Promise<[AppointmentEntity[], number]> {
    const { order, where, take, skip } = options;

    const queryBuilder = this.repository.createQueryBuilder('appointment');

    let joinTransaction = false; // this's used to indicate that we need to join transaction (Appointment -> TransactionEntity)
    let joinAssigners = false; // this's used to indicate that we need to join assigners (TransactionEntity -> UserEntity)

    // order
    queryBuilder.orderBy(this.getSpecialOrders((order || {}) as AppointmentSortFields));

    for (const key in order || {}) {
      if (key === 'date') {
        queryBuilder.addOrderBy('appointment.date > NOW()', OrderConstant.DESC);
        queryBuilder.addOrderBy(
          `abs(extract(day from '${new Date().toISOString()}'::timestamp - appointment.date::timestamp))`,
          (order as any)[key],
        );
        continue;
      }
      queryBuilder.addOrderBy(`appointment.${key}`, (order as any)[key]);
    }

    // query client name & company name
    if (query && query?.length > 0) {
      joinAssigners = true;
      const combineFilterIds = await this.elsService.combineFilterIds([UserEntity, CompanyEntity], {}, query);
      const userQueryIds = combineFilterIds[UserEntity.elsIndex];
      const companyQueryIds = combineFilterIds[CompanyEntity.elsIndex];
      if (userQueryIds.length === 0 && companyQueryIds.length === 0) {
        // match nothing
        return [[], 0];
      }
      queryBuilder.andWhere(
        `(${
          userQueryIds.length > 0
            ? 'assigner.id In(:...userQueryIds) OR transaction.createdBy In(:...userQueryIds)'
            : ''
        }${userQueryIds.length > 0 && companyQueryIds.length > 0 ? ' OR ' : ''}${
          companyQueryIds.length > 0 ? 'assigner.company In(:...companyQueryIds)' : ''
        })`,
        {
          userQueryIds,
          companyQueryIds,
        },
      );
    }

    // filter
    const assignmentStatus = (where as any)?.assignmentStatus;
    Object.keys(where || {}).forEach((key) => {
      const param = {};
      (param as any)[key] = (where as any)[key];
      switch (key) {
        case AppointmentConditionField.STATUS:
          queryBuilder.andWhere('appointment.status In(:...statuses)', {
            statuses: ((where as any)[key] as string).split(','),
          });
          break;

        case AppointmentConditionField.DOCUMENT_STATUS:
          queryBuilder.andWhere('appointment.documentStatus In(:...documentStatuses)', {
            documentStatuses: ((where as any)[key] as string).split(','),
          });
          break;

        case AppointmentConditionField.COMPANY:
          joinAssigners = true;
          queryBuilder.andWhere('assigner.company = :company', param);
          break;

        case AppointmentConditionField.ASSIGNED_TO_NOTARY: {
          const validNotaryQueryAssignmentStatuses = Object.values(AssignmentStatus).filter(
            (status) => status !== AssignmentStatus.REJECTED,
          );
          queryBuilder.innerJoinAndSelect('appointment.assignments', 'assignment');
          queryBuilder.andWhere('assignment.notary = :assignedToNotary', param);
          queryBuilder.andWhere('assignment.status IN(:...assignmentStatus)', {
            assignmentStatus: assignmentStatus
              ? (assignmentStatus as string).split(',')
              : validNotaryQueryAssignmentStatuses,
          });
          break;
        }

        case AppointmentConditionField.ASSIGNED_TO_SIGNATORY:
          queryBuilder.innerJoinAndSelect('appointment.signatories', 'user');
          queryBuilder.andWhere('user.id = :assignedToSignatory', param);
          break;

        case AppointmentConditionField.ASSIGNERS:
        case AppointmentConditionField.CREATED_BY:
          /**
           * This is special case
           * if both require assigners && createdBy -> use OR statement
           */
          if (
            (key === AppointmentConditionField.ASSIGNERS && ((where || {}) as any).createdBy) ||
            (key === AppointmentConditionField.CREATED_BY && ((where || {}) as any).assigners)
          ) {
            joinAssigners = true;
            joinTransaction = true;
            queryBuilder.andWhere('(assigner.id In(:...assigners) OR transaction.createdBy In(:...createdBy))', {
              assigners: (where as any).assigners,
              createdBy: (where as any).createdBy,
            });
            // break here to exit case
            break;
          }
          // only require assigners
          if (key === AppointmentConditionField.ASSIGNERS) {
            joinAssigners = true;
            queryBuilder.andWhere('assigner.id In(:...assigners)', {
              assigners: (where as any).assigners,
            });
          }
          // only require createdBy
          if (key === AppointmentConditionField.CREATED_BY) {
            joinTransaction = true;
            queryBuilder.andWhere('transaction.createdBy In(:...createdBy)', {
              createdBy: (where as any).createdBy,
            });
          }
          break;

        case AppointmentConditionField.STATE: {
          const statesFilter = ((param as any).state as string).split(',');
          let queryString = '';
          const addressState = {};
          statesFilter.forEach((state, ind) => {
            queryString += `appointment.address @> :address_${state}`;
            (addressState as any)[`address_${state}`] = {
              state,
            };
            if (ind < statesFilter.length - 1) {
              queryString += ' OR ';
            }
          });

          queryBuilder.andWhere(`(${queryString})`, addressState);
          break;
        }

        case AppointmentConditionField.FROM_DATE: {
          queryBuilder.andWhere('appointment.date >= :fromDate', param);
          break;
        }

        case AppointmentConditionField.TO_DATE: {
          queryBuilder.andWhere('appointment.date <= :toDate', param);
          break;
        }

        case AppointmentConditionField.LOCATION_IDS: {
          joinTransaction = true;
          queryBuilder.andWhere('transaction.location In(:...locationIds)', {
            locationIds: (where as any).locationIds,
          });
          break;
        }

        default:
          if (assignmentStatus) {
            break;
          }
          queryBuilder.andWhere(`appointment.${key} = :${key}`, param);
      }
    });

    // join
    if (joinTransaction || joinAssigners) {
      queryBuilder.innerJoin('appointment.transaction', 'transaction');
    }
    if (joinAssigners) {
      queryBuilder.leftJoin('transaction.assigners', 'assigner');
    }

    // take & skip
    if (typeof skip === 'number' && typeof take === 'number') {
      queryBuilder.offset(skip).limit(take);
    }

    // results
    const results = await queryBuilder.getMany();
    // Handle for history view
    if (!(where as any)?.status && assignmentStatus) {
      // case other notary has approved the appointment which you have rejected
      const appointments = results.filter((appointment) => {
        if (appointment.status === AppointmentStatus.APPROVED) {
          return appointment.assignments?.every((assignment) => assignment.status !== AssignmentStatus.APPROVED);
        }
        return true;
      });
      return [appointments, appointments.length];
    }
    const count = await queryBuilder.getCount();
    return [results, count];
  }

  public async findWithPagination(
    filter: FindManyOptions<AppointmentEntity>,
    pageOptionsDto: PageOptionsDto,
    query = '',
  ): Promise<[AppointmentEntity[], number]> {
    const user = getCurrentUser();
    const { order, priorityId, withDistance, ...restFilter } = filter as unknown as AppointmentArgs;

    // default order sort

    const orderFields = { ...(order || {}) } as AppointmentSortFields;

    // auth filter
    const authFilter: {
      assigners?: string[];
      assignedToNotary?: string;
      company?: string;
      createdBy?: string[];
      locationIds?: string[];
      assignedToSignatory?: string;
    } = {};
    switch (user?.role) {
      case RoleType.NOTARY: {
        authFilter.assignedToNotary = user.id;
        break;
      }
      case RoleType.SIGNATORY: {
        authFilter.assignedToSignatory = user.id;
        break;
      }
      case RoleType.CLIENT: {
        // authFilter.createdBy = [user.id];
        // if (user.companyRole === CompanyRoleType.ADMIN) {
        //   // ComAdmin
        //   authFilter.company = user.company;
        // } else {
        //   // if user is employee
        //   authFilter.assigners = [user.id];
        //   // if user is location admin
        //   const locationAdminPermissions = await this.usersLocationsService.getLocationsAdmin(user);
        //   if (locationAdminPermissions.length > 0) {
        //     const allUsers = await this.usersLocationsService.getUserBelongToLocation(
        //       locationAdminPermissions.map((l) => l.location as string),
        //       [user.id],
        //     );
        //     const allUserIds = allUsers.map((u) => u.id);
        //     authFilter.assigners = [...allUserIds, user.id];
        //     authFilter.createdBy = [...allUserIds, user.id];
        //   }
        // }
        if (user.companyRole === CompanyRoleType.REGULAR) {
          // filter location in case createdBy dont have perm at some location
          const locations = await this.usersLocationsService.getLocationsContainUser([user.id]);
          if (locations.length === 0) {
            // user dont have perm at any location
            return [[], 0];
          }

          if ((filter as any).locationIds) {
            // filter locationIds required => only get locations which user have perm at
            const filterLocationIds = (filter as any).locationIds as string[];
            authFilter.locationIds = filterLocationIds.filter((lId) => locations.some((l) => l.id === lId));
            // if there's no location match
            if (authFilter.locationIds.length === 0) {
              return [[], 0];
            }
          } else {
            // location filter not required => only get locations that user have perm at
            authFilter.locationIds = locations.map((l) => l.id);
          }
        }

        if (typeof (filter as unknown as AppointmentArgs).onlyMine === 'boolean') {
          const { onlyMine } = filter as unknown as AppointmentArgs;
          if (onlyMine) {
            authFilter.createdBy = [user.id];
            authFilter.assigners = [user.id];
          }
        }

        authFilter.company = user.companyId;
      }
    }

    const results = await this.findAndCountWithCondition(
      {
        order: orderFields,
        where: { ...omit(restFilter, ['onlyMine', 'locationIds']), ...authFilter },
        take: pageOptionsDto.take,
        skip: pageOptionsDto.skip,
      },
      query,
    );

    // priority id -> bring to front
    if (typeof priorityId === 'string') {
      // sort
      let isExisting = false;
      results[0] = sortBy(results[0], ({ id }) => {
        if (id === priorityId) {
          isExisting = true;
          return 0;
        }
        return 1;
      });
      // if can not find out app in list
      if (!isExisting) {
        const priorityAppointment = await this.findOne({ id: priorityId });
        if (priorityAppointment) {
          results[0] = [priorityAppointment, ...results[0]];
        }
      }
    }

    if (withDistance && user?.address1) {
      results[0] = await this.assignAppointmentDistances(results[0], user);
    }

    return results;
  }

  /**
   * This function used in case want to update many records with same condition (WHERE)
   * @param filter AppointmentEntity
   * @param updatedDoc AppointmentEntity
   * @returns UpdateResult
   */
  async updateManyEntityOneCondition(
    filter: FindConditions<AppointmentEntity>,
    updatedDoc: DeepPartial<AppointmentEntity>,
  ): Promise<UpdateResult> {
    return this.appointmentRepository.update(filter, updatedDoc as any);
  }

  async sendCancelledAppointmentNotify(appointment: AppointmentEntity): Promise<void> {
    // get client & notaries
    const assignments = await this._assignmentService.find({ appointment: appointment.id });
    const client = await this._userRepository
      .createQueryBuilder('user')
      .innerJoin('user.assignedTransactions', 'transaction')
      .innerJoin('transaction.appointments', 'appointment')
      .where('appointment.id = :id', { id: appointment.id })
      .getOne();
    const notaries = await this._userRepository.find({
      where: { id: In(assignments.map((assignment) => assignment.notary)) },
    });

    // send notify for each
    [client, ...notaries].forEach((user: any) => {
      // notify
      this._notificationService.create({
        link: `/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
        receiver: user.id,
        subType: NotificationSubType.APPOINTMENT_CANCELLED,
        title: 'Appointment cancelled',
        description: '',
      });
      // email
      void this._sparkpostService.send(
        APPOINTMENT.CANCELLED,
        user.email,
        {
          appointment,
          username: user.email || user.firstName,
          url: `${this.myConfigService.data.feUrl}/appointments?priorityId=${appointment.id}&detail=true&tab=all`,
        },
        EmailCategories.APPOINTMENT,
        user.emailDisable,
      );
    });
  }

  async logActivityLinkFiles(
    previousFiles: FileEntity[],
    files: string[] | DeepPartial<FileEntity>[],
    user: UserEntity,
    appointment: AppointmentEntity,
    transaction: TransactionEntity,
  ): Promise<void> {
    try {
      if (previousFiles.length === 0 && files.length === 0) {
        return;
      }

      const linkedFiles = await this.fileService.find({
        id: In(
          typeof files[0] === 'string'
            ? (files as string[])
            : (files as unknown as FileEntity[]).map((f: FileEntity) => f.id),
        ),
      });

      const deletedFiles = previousFiles.filter((pf) => !linkedFiles.some((lf) => lf.id === pf.id));
      const newFiles = linkedFiles.filter((lf) => !previousFiles.some((pf) => lf.id === pf.id));

      if (deletedFiles.length > 0) {
        void this.loggerService.create({
          transaction: transaction.id,
          user: user.id,
          activityType: ActivityLogEnum.FILE_ACTION,
          details: {
            message: this.loggerService.generateActivityMessage({
              currentAppointment: appointment,
              currentTransaction: transaction,
              files: deletedFiles,
              subType: LogSubTypeEnum.UNLINK_DOC_APPOINTMENT,
            } as any) as any,
          },
          type: LogTypeEnum.APPOINTMENT,
        });
      }
      if (newFiles.length > 0) {
        void this.loggerService.create({
          transaction: transaction.id,
          user: user.id,
          activityType: ActivityLogEnum.FILE_ACTION,
          details: {
            message: this.loggerService.generateActivityMessage({
              currentAppointment: appointment,
              currentTransaction: transaction,
              files: newFiles,
              subType: LogSubTypeEnum.LINK_DOC_APPOINTMENT,
            } as any) as any,
          },
          type: LogTypeEnum.APPOINTMENT,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }

  /**
   * !Note: for updating files => only use fileIds input
   * @param filter AppointmentEntity
   * @param updatedDoc AppointmentInput
   * @param user UserEntity
   * @returns AppointmentEntity
   */
  public async update(
    filter: FindConditions<AppointmentEntity>,
    updatedDoc: DeepPartial<AppointmentInput>,
  ): Promise<AppointmentEntity> {
    const user = getCurrentUser();
    const doc = await this.findOne(filter, { relations: ['files', 'price', 'signatories'] });
    const previousStatus = doc.status;
    const previousTime = doc.date;
    const previousFiles = doc.files || [];
    const previousDocumentStatus = doc.documentStatus;

    // only check when status change
    if (updatedDoc.status && updatedDoc.status !== doc.status) {
      // if request cancel appointment -> check current status
      if (updatedDoc.status === AppointmentStatus.CANCELLED && doc.status !== AppointmentStatus.OPEN) {
        throw new BadRequestException('Appointment was matched, approved or cancelled');
      }

      // if request COMPLETED appointment -> check current status is APPROVED
      if (updatedDoc.status === AppointmentStatus.COMPLETED && doc.status !== AppointmentStatus.APPROVED) {
        throw new BadRequestException('There is no Notary approve this appointment');
      }
    }

    /**
     * In case: throw error when updating appointment to completed without accepted returned document or appointment has already completed
     */
    if ((updatedDoc.status || previousStatus) === AppointmentStatus.COMPLETED) {
      const validDocumentStatusForCompleted = [AppointmentDocumentStatus.ACCEPTED, AppointmentDocumentStatus.MAILED];
      const hasNewDocumentStatus = updatedDoc.documentStatus && updatedDoc.documentStatus !== previousDocumentStatus;
      const isDiscussingDocumentOrLacksFeedback =
        hasNewDocumentStatus && !validDocumentStatusForCompleted.includes(updatedDoc!.documentStatus!);

      if (isDiscussingDocumentOrLacksFeedback) {
        throw new BadRequestException(AppointmentException.LACK_FEEDBACK_OR_DOCUMENT_REJECTED);
      }
    }

    let fileIds: string[] = [];
    let scannedFileIds: string[] = [];
    let labelFileIds: string[] = [];
    Object.keys(updatedDoc).forEach((key) => {
      // ignore documents
      if (key === 'fileIds') {
        fileIds = updatedDoc.fileIds as any;
        return;
      }
      if (key === 'scannedFileIds') {
        scannedFileIds = updatedDoc.scannedFileIds as any;
        return;
      }
      if (key === 'labelFileIds') {
        labelFileIds = updatedDoc.labelFileIds as any;
        return;
      }
      (doc as any)[key] = (updatedDoc as any)[key];
    });

    // validate signatories
    if (updatedDoc.signatoryIds) {
      const signatories = await this._userRepository.findByIds(updatedDoc.signatoryIds);
      if (updatedDoc.signatoryIds.length !== signatories.length) {
        throw new BadRequestException(generateException('Signatory Ids', CommonException.ARE_NOT_VALID));
      }
      doc.signatories = signatories;
    }

    const errors = await validate(doc);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }
    // save
    const appointment = await this.repository.save(doc as any);
    // Auto assign notary
    const currentTransaction = await this.transactionService.findOne({ id: appointment.transaction as any });
    if (updatedDoc?.autoAssignStatus && updatedDoc.autoAssignStatus !== AutoAssignStatus.NONE) {
      this._eventEmitter.emit(AppointmentEvent.ASSIGN_NOTARY, {
        user,
        appointment,
        transaction: currentTransaction,
      });
    }

    // add signatories to transaction as soon as appointment's updated
    const isClient = user?.role === RoleType.CLIENT;
    if (updatedDoc.signatoryIds && isClient) {
      await this.transactionService.assignSignatories(appointment.signatories, appointment.transaction);
    }

    const isSigCreateAppointment = !!appointment.signatoryTransactionType;

    if (previousStatus !== appointment.status) {
      if (appointment.status === AppointmentStatus.APPROVED && appointment.notary) {
        // let notary join room
        const chatRoom = (await this.findById(appointment.id, { relations: ['chatRoom'] })).chatRoom as ChatRoomEntity;
        await this.chatRelationService.joinRoom(appointment.notary, chatRoom.id);
      }
      if (
        appointment.status === AppointmentStatus.CANCELLED ||
        appointment.status === AppointmentStatus.OPEN ||
        appointment.status === AppointmentStatus.REQUESTED
      ) {
        // let notary left room
        const chatRoom = (await this.findById(appointment.id, { relations: ['chatRoom'] })).chatRoom as ChatRoomEntity;
        const users = (
          await this.chatRelationRepository.find({ where: { chatRoom: chatRoom.id }, relations: ['user'] })
        ).map((r) => r.user as UserEntity);
        const notary = users.find((u) => u.role === RoleType.NOTARY);
        if (notary) {
          await this.chatRelationService.leaveRoom(notary.id, chatRoom.id);
        }
      }
    }

    // update price
    const currentAppointmentPrice = appointment.price;
    const isNotaryOfferUpdating =
      updatedDoc.notaryOffer && updatedDoc.notaryOffer !== currentAppointmentPrice.notaryInPersonOffer;
    if (isNotaryOfferUpdating) {
      await this._priceService.update(
        {
          id: currentAppointmentPrice.id,
        },
        {
          notaryRONOffer: updatedDoc.notaryOffer,
          notaryInPersonOffer: updatedDoc.notaryOffer,
        },
      );
    }

    if (isSigCreateAppointment) {
      // If signatory create appointment => dont need to log activities and reupdate transaction status
      return appointment;
    }

    // Client company create appointment

    // update documents
    if (fileIds || scannedFileIds || labelFileIds) {
      await this.checkCreateOrUpdateDocuments(appointment, fileIds, scannedFileIds, labelFileIds);
      void this.logActivityLinkFiles(previousFiles, fileIds, user!, appointment, currentTransaction);
    }
    // log activities
    if (updatedDoc.files) {
      void this.logActivityLinkFiles(
        previousFiles,
        updatedDoc.files as any,
        user as any,
        appointment,
        currentTransaction,
      );
    }

    if (updatedDoc.status) {
      // re-update transaction status
      await this.transactionService.reUpdateStatus(appointment.transaction);

      if (updatedDoc.status === AppointmentStatus.APPROVED && updatedDoc.status !== previousStatus) {
        // create invoice when assign approved
        await this.createNotaryInvoice(appointment);
        await this.createClientInvoice(appointment);
      }

      if (updatedDoc.status === AppointmentStatus.COMPLETED && updatedDoc.status !== previousStatus) {
        // only create invoice detail when completed & difference previous status (avoid create multiple)
        await this.createNotaryInvoiceDetail(appointment);
        await this.createClientInvoiceDetail(appointment);
      }
    }

    // if request cancel appointment
    // -> send notify to client & notaries
    // -> delete invoice detail in invoice summary
    if (updatedDoc.status === AppointmentStatus.CANCELLED && previousStatus !== AppointmentStatus.CANCELLED) {
      // send notify
      void this.sendCancelledAppointmentNotify(appointment);
      // delete invoice detail
      await this._invoiceDetailService.delete({
        appointment: appointment.id,
      });
      // log activity
      void this.loggerService.create({
        transaction: currentTransaction?.id,
        user: (user?.id as any) || null,
        activityType: ActivityLogEnum.CANCELLED,
        details: {
          message: this.loggerService.generateActivityMessage({
            currentTransaction,
            currentAppointment: appointment,
            subType: LogSubTypeEnum.CANCEL_APPOINTMENT,
          } as any) as any,
        },
        type: LogTypeEnum.APPOINTMENT,
      });
    }

    if (updatedDoc.date) {
      if (
        moment(appointment.date).format(FORMAT_FULL_DATE_DISPLAY) !==
        moment(previousTime).format(FORMAT_FULL_DATE_DISPLAY)
      ) {
        void this.loggerService.create({
          transaction: currentTransaction?.id,
          user: user!.id as any,
          activityType: ActivityLogEnum.MODIFIED,
          details: {
            message: this.loggerService.generateActivityMessage({
              currentTransaction,
              currentAppointment: { ...appointment, date: previousTime } as AppointmentEntity,
              editedAppointment: appointment,
              subType: LogSubTypeEnum.CHANGE_APPOINTMENT_TIME,
            } as any) as any,
          },
          type: LogTypeEnum.APPOINTMENT,
        });
      }
    }

    return appointment;
  }

  // override update many service
  public async updateMany(
    filterList: FindConditions<AppointmentEntity>[],
    updatedDoc: DeepPartial<AppointmentInput>[],
  ): Promise<AppointmentEntity[]> {
    if (filterList.length !== updatedDoc.length) {
      throw new Error('Invalid payload');
    }
    // use for loop to execute task sequentially
    const results: AppointmentEntity[] = [];
    for (let ind = 0; ind < filterList.length; ind++) {
      results.push(await this.update(filterList[ind], updatedDoc[ind]));
    }
    return results;
  }

  async logActivityDeleteAppointment(appointment: AppointmentEntity): Promise<void> {
    const user = getCurrentUser();
    try {
      const transaction = await this.transactionService.findById(appointment.transaction);
      await this.loggerService.create({
        transaction: transaction.id,
        activityType: ActivityLogEnum.CANCELLED,
        user: user ? (user.id as any) : null,
        details: {
          message: this.loggerService.generateActivityMessage({
            currentAppointment: appointment,
            currentTransaction: transaction,
            subType: LogSubTypeEnum.DELETE_APPOINTMENT,
          } as any) as any,
        },
        type: LogTypeEnum.APPOINTMENT,
      });
    } catch (err) {
      console.error(err);
    }
  }

  public async delete(filters: FindConditions<AppointmentEntity> | string[] | string): Promise<DeleteResult> {
    let appointmentFilter: string[] = [];
    if (typeof filters === 'string') {
      appointmentFilter = [filters];
    } else if (Array.isArray(filters)) {
      appointmentFilter = filters;
    } else {
      appointmentFilter = [filters.id as string];
    }
    // invoice detail
    await this._invoiceDetailService.delete({ appointment: In(appointmentFilter) });
    // log activities
    const appointments = await this.find({ id: In(appointmentFilter) });
    appointments.forEach((app) => void this.logActivityDeleteAppointment(app));
    // soft delete appointment
    return this.repository.softDelete(filters);
  }

  public async getAppointmentCoordinates(appointments: AppointmentEntity[]): Promise<number[][]> {
    const tasks: any[] = [];
    appointments.forEach((app) => {
      if (Array.isArray(app.address?.coordinate)) {
        tasks.push(app.address?.coordinate);
      } else if (app.address?.address1) {
        tasks.push(getCoordinate(formatAddress(app.address), this._redisClient));
      } else {
        tasks.push(null);
      }
    });
    return Promise.all(tasks);
  }

  public async assignAppointmentDistances(
    appointments: AppointmentEntity[],
    user: UserEntity,
  ): Promise<AppointmentEntity[]> {
    try {
      // get user coordinate
      if (!user.address1) {
        console.error("user's address line 1 is null");
        return appointments;
      }
      const userCoordinate = Array.isArray(user.coordinate)
        ? user.coordinate
        : await getCoordinate(formatAddress(user), this._redisClient);
      if (!userCoordinate) {
        console.error("can not find user's coordinate");
        return appointments;
      }

      // get appointment coordinates
      const appCoordinates = await this.getAppointmentCoordinates(appointments);

      // distances
      for (let ind = 0; ind < appCoordinates.length; ind++) {
        const ac = appCoordinates[ind];
        if (ac) {
          try {
            (appointments as any)[ind].distance = await getDistance(userCoordinate, ac, this._redisClient);
          } catch (_) {
            /*console.error(err)*/
          }
        }
      }
      return appointments;
    } catch (err) {
      console.error(err);
      return appointments;
    }
  }

  public async assignSingleAppointmentDistance(
    appointment: AppointmentEntity,
    user: UserEntity,
  ): Promise<AppointmentEntity> {
    try {
      return (await this.assignAppointmentDistances([appointment], user))[0];
    } catch (err) {
      console.error(err);
      return appointment;
    }
  }

  async reUpdateStatus(appointmentId: string): Promise<void> {
    // get all assignment
    const assignments = await this._assignmentService.find({ where: { appointment: appointmentId } });
    // if there is no assignment -> OPEN
    if (assignments.length === 0) {
      await this.updateRaw(
        { id: appointmentId },
        {
          status: AppointmentStatus.OPEN,
          notary: null as any,
        },
      );
      return;
    }
    // check each assignment
    let rejectedCount = 0,
      isApproved = false;

    for (const assignment of assignments) {
      // if there is one approved assignment
      if (assignment.status === AssignmentStatus.APPROVED) {
        isApproved = true;
        break;
      }
      if (assignment.status === AssignmentStatus.REJECTED) {
        rejectedCount++;
      }
    }
    // there is one approved assignment
    if (isApproved) {
      return;
    }
    // console.log('some assignment waiting for notary');
    //  rejectedCount === assignments.length -> all assignment were rejected -> OPEN
    // some assignment waiting for notary -> REQUESTED
    const status = rejectedCount === assignments.length ? AppointmentStatus.OPEN : AppointmentStatus.REQUESTED;
    await this.updateRaw(
      { id: appointmentId },
      {
        status,
        notary: null as any,
      },
    );
  }

  async checkMarkCompleteAppointment(filter: FindConditions<AppointmentEntity>): Promise<void> {
    const appointment = await this.findOne(filter);
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    if (appointment.status !== AppointmentStatus.APPROVED) {
      throw new Error("Could not mark complete appointment, check it's status");
    }
  }

  async generateShippingLabel(appointmentId: string): Promise<DocumentEntity> {
    const currentUser = getCurrentUser();
    if (currentUser?.role !== RoleType.NOTARY) {
      throw new BadRequestException('Only NOTARY use this API');
    }
    const user = await this.userService.findById(currentUser.id, { relations: ['contacts'] });
    const appointment = await this.findById(appointmentId, { relations: ['transaction'] });
    const transaction = appointment.transaction as unknown as TransactionEntity;
    const { location } = (await this.transactionService.findById(transaction.id, { relations: ['location'] })) as {
      location: LocationEntity;
    };
    if (appointment?.notary !== user.id) {
      throw new ForbiddenException('Permission denied');
    }
    if (extractNumberFromString(transaction.returnShippingNumber || location?.number).length !== 10) {
      throw new InternalServerErrorException('Location number format wrong, 10 digits');
    }
    const { company } = (await this.userService.findById(transaction.createdBy as string, {
      relations: ['company'],
    })) as unknown as { company: CompanyEntity };
    const data = await this.fedExService.createShipment(
      {
        contact: {
          personName: user.fullName,
          emailAddress: user.email,
          phoneNumber: extractNumberFromString(this.fedExService.findContact(user.contacts).number),
        },
        address: this.fedExService.mapAddress(user.docShippingAddress),
      },
      [
        {
          contact: {
            personName: location.name,
            phoneNumber: extractNumberFromString(location?.number || ''),
            companyName: company.name,
          },
          address: this.fedExService.mapAddress(transaction.returnShippingAddress || location?.address),
        },
      ],
      location?.returnShippingAccount?.accountNo || this.myConfigService.data.fedex.defaultShippingAccount!,
      1,
      appointment.shippingOptions?.serviceType || ShippingServiceTypeEnum.PRIORITY_OVERNIGHT,
    );
    const extractedPayload = this.fedExService.extractResponse(data);

    const labelBuffer = Buffer.from(extractedPayload.encodedLabel, 'base64');
    return this.documentService.uploadDocuments(
      (appointment.transaction as unknown as TransactionEntity).id,
      [
        {
          mimetype: 'application/pdf',
          originalname: `shipping label - ${extractedPayload.trackingNumber}.pdf`,
          size: labelBuffer.byteLength,
          buffer: labelBuffer,
        } as unknown as Express.Multer.File,
      ],
      SubType.SHIPPING_LABEL,
      [appointment.id],
      {
        description: 'Shipping label',
        trackingNumber: extractedPayload.trackingNumber,
        accountNo:
          transaction.returnShippingAccount?.accountNo || this.myConfigService.data.fedex.defaultShippingAccount,
      },
    );
  }

  async validateShippingAccountNo(accountNo: string): Promise<string> {
    await this.fedExService.validateShipment(
      mockTestValidateShippingAccount.shipper,
      mockTestValidateShippingAccount.recipients,
      accountNo,
      mockTestValidateShippingAccount.weight,
      mockTestValidateShippingAccount.serviceType,
    );
    return 'SUCCESS';
  }

  async markVersionForDocument({ appointment }: { appointment: AppointmentEntity }): Promise<void> {
    // Getting uploaded documents, it's marked as returned document (just uploaded)
    const uploadedDocuments = (await this._notaryUploadDocumentService.find({
      where: {
        appointment: appointment.id,
        version: null,
      },
      order: { createdAt: OrderConstant.DESC },
    }))!;

    if (uploadedDocuments?.length === 0) {
      throw new InternalServerErrorException('Must upload files first!');
    }
    const latestVersion = (await this._notaryUploadDocumentService.getLatestVersion(appointment.id))!;
    // Only latest uploaded document will be marked as returned document
    const mainUploadedDocumentId = uploadedDocuments.shift()!.id;
    const isNonVersion = isNaN(latestVersion as any) || latestVersion === null;
    await this._notaryUploadDocumentService.update(
      {
        id: mainUploadedDocumentId,
      },
      {
        version: isNonVersion ? 0 : latestVersion + 1,
      },
    );

    // Removing unnecessary uploaded documents
    const uploadedDocumentLeftIds = uploadedDocuments.map((uploadedDocument) => uploadedDocument.id);

    await this._notaryUploadDocumentService.delete(uploadedDocumentLeftIds);
  }

  async countByTransactionIds(transactionIds: string[]): Promise<{ transactionId: string; count: number }[]> {
    return this.createQueryBuilder()
      .select(`${this.entityAlias}.transaction`, 'transactionId')
      .addSelect(`COUNT(${this.entityAlias}.id)`, 'count')
      .where(`${this.entityAlias}.transaction IN (:...transactionIds)`, { transactionIds })
      .groupBy(`${this.entityAlias}.transaction`)
      .getRawMany();
  }

  async getCountByBatch(transactionIds: string[]): Promise<number[]> {
    const appointmentCount = await this.countByTransactionIds(transactionIds);

    return transactionIds.map((id) => appointmentCount.find(({ transactionId }) => transactionId === id)?.count ?? 0);
  }

  getManyForCalculatePriceByTransactionIds(transactionIds: string[]): Promise<AppointmentEntity[]> {
    return this.createQueryBuilder(this.entityAlias)
      .select([
        'assignment.id',
        'assignment.status',
        `${this.entityAlias}.id`,
        `${this.entityAlias}.transaction`,
        `${this.entityAlias}.type`,
        'appointmentPrice.notaryInPersonOffer',
        'appointmentPrice.notaryRONOffer',
        'appointmentPrice.systemInPersonFee',
        'appointmentPrice.systemRONFee',
        'appointmentPrice.notaryFeePercentage',
        'assignmentPrice.notaryInPersonOffer',
        'assignmentPrice.notaryRONOffer',
        'assignmentPrice.systemInPersonFee',
        'assignmentPrice.systemRONFee',
        'assignmentPrice.notaryFeePercentage',
      ])
      .innerJoin(`${this.entityAlias}.price`, 'appointmentPrice')
      .leftJoin(
        `${this.entityAlias}.assignments`,
        'assignment',
        `${this.entityAlias}.status IN(:...completedAppointmentStatuses) AND assignment.status = :approvedAssignmentStatus`,
        {
          completedAppointmentStatuses: [AppointmentStatus.APPROVED, AppointmentStatus.COMPLETED],
          approvedAssignmentStatus: AssignmentStatus.APPROVED,
        },
      )
      .leftJoin('assignment.price', 'assignmentPrice')
      .where(`${this.entityAlias}.transaction IN(:...transactionIds)`, { transactionIds })
      .getMany();
  }

  async getLoaderByTransactionIds(transactionIds: string[]): Promise<AppointmentEntity[][]> {
    const appointments = await this.find({
      where: { transaction: In(transactionIds) },
      order: {
        createdAt: -1,
      },
    });

    return transactionIds.map((transactionId) =>
      appointments.filter((appointment) => appointment.transaction === transactionId),
    );
  }

  createLoader() {
    return {
      countByTransactionIds: new DataLoader((transactionIds: string[]) => this.getCountByBatch(transactionIds)),
      getByTransactionIds: new DataLoader((transactionIds: string[]) => this.getLoaderByTransactionIds(transactionIds)),
      resolverAssignedSignatories: new DataLoader(async (appointmentIds: string[]) => {
        const currentAppointment = (await this.repository.findByIds(appointmentIds, { relations: ['signatories'] }))!;

        const currentAppointmentGroupBy = keyBy(currentAppointment, 'id');
        return appointmentIds.map((id) => {
          return currentAppointmentGroupBy[id].signatories;
        });
      }),
      resolverPrice: new DataLoader(async (appointmentIds: string[]) => {
        const currentAppointment = (await this.repository.findByIds(appointmentIds, { relations: ['price'] }))!;
        const currentAppointmentGroupBy = keyBy(currentAppointment, 'id');
        return appointmentIds.map((id) => {
          return currentAppointmentGroupBy[id].price;
        });
      }),

      resolverAppointment: new DataLoader(async (appointmentIds: string[]) => {
        const result = await this.appointmentRepository.findByIds(appointmentIds);
        const resultGroupBy = keyBy(result, 'id');
        return appointmentIds.map((notaryId) => {
          return resultGroupBy[notaryId];
        });
      }),
    };
  }
}
