import { AbstractService } from '@common/abstract.service';
import { OrderConstant } from '@common/constants';
import { AppointmentDocumentStatus } from '@common/constants/appointment.constant';
import { UploadType } from '@common/constants/aws.constant';
import { Direction } from '@common/constants/document.constant';
import { ActivityLogEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { NotificationType } from '@common/constants/notification.constant';
import { CompanyRoleType, RoleType } from '@common/constants/user.constant';
import { FileException } from '@common/errors';
import { getCurrentUser } from '@common/utils/request-context';
import { IDocumentLog } from '@interfaces/ILogger';
import AppointmentService from '@modules/appointment/appointment.service';
import DocumentService from '@modules/document/document.service';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import LoggerEntity from '@modules/logger/logger.entity';
import LoggerService from '@modules/logger/logger.service';
import NotificationService from '@modules/notification/notification.service';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import UsersLocationsService from '@modules/usersLocations/usersLocations.service';
import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AwsS3Service } from '@shared/services/aws-s3.service';
import { validate } from 'class-validator';
import mime from 'mime-types';
import moment from 'moment';
import { Readable } from 'stream';
import { DeepPartial, FindConditions, FindManyOptions, FindOneOptions, Raw } from 'typeorm';
import { Repository } from 'typeorm';
import { v4 } from 'uuid';

import NotaryUploadDocumentInput from './dto/NotaryUploadDocumentInput';
import NotaryUploadDocumentEntity from './notaryUploadDocument.entity';

@Injectable()
export default class NotaryUploadDocumentService extends AbstractService<NotaryUploadDocumentEntity> {
  constructor(
    @InjectRepository(NotaryUploadDocumentEntity)
    public readonly notaryUploadDocumentRepository: Repository<NotaryUploadDocumentEntity>,
    @Inject(forwardRef(() => AppointmentService))
    private readonly _appointmentService: AppointmentService,
    private readonly _fileService: FileService,
    private readonly _s3: AwsS3Service,
    private readonly _usersLocationsService: UsersLocationsService,
    private readonly _transactionService: TransactionService,
    private readonly _loggerService: LoggerService,
    private readonly _notificationService: NotificationService,
    private readonly _documentService: DocumentService,
  ) {
    super(notaryUploadDocumentRepository);
  }

  async uploadDocumentsForNotary(
    user: UserEntity,
    appointmentId: string,
    file: Express.Multer.File,
    details: any = { description: 'Signed documents' },
  ): Promise<NotaryUploadDocumentEntity> {
    // check exist appointment
    const existAppointment = await this._appointmentService.appointmentRepository.findOne({ id: appointmentId });

    if (!user || !existAppointment) {
      throw new ForbiddenException('Permission denied or unable to find the appointment');
    }
    if (user.role !== RoleType.NOTARY) {
      throw new ForbiddenException('Only Notary can use this API');
    }

    // upload file
    const fileId = v4();
    await this._s3.uploadDocument(file, fileId, UploadType.RETURNED_DOCUMENT);

    // // create file entity
    const newFile = await this._fileService.create({
      details,
      id: fileId,
      user: user.id,
      name: file.originalname,
      type: file.mimetype,
      path: this._s3.getReturnedDocumentPath(file, fileId),
      extension: <string>mime.extension(file.mimetype),
      pipeFrom: 'restricted',
      thumbnailPipeFrom: 'restricted',
      size: file.size,
      appointments: [existAppointment as any],
    });

    // create document
    const createdInput: Partial<NotaryUploadDocumentInput> = {
      appointment: appointmentId,
      details: typeof details === 'string' ? JSON.parse(details) : details || {},
      file: newFile,
      user: user.id,
    };

    const returnedDocuments = await this.find({
      where: {
        appointment: appointmentId,
      },
    });
    const parentDocument = returnedDocuments.find((doc) => !doc?.parentDocument && doc?.version === 0);
    if (parentDocument) {
      createdInput.parentDocument = parentDocument.id;
    }
    // Update document status for appointment
    const isFirstUploadedDocument = returnedDocuments.every(
      (returnedDocument) => returnedDocument.version || returnedDocument.version === 0,
    );
    if (isFirstUploadedDocument) {
      await this._appointmentService.update(
        {
          id: appointmentId,
        },
        {
          documentStatus: AppointmentDocumentStatus.UPLOADED,
        },
      );
    }
    // Logger
    const logInputs: LoggerEntity[] = [];
    const transaction = await this._transactionService.findOne(
      {
        id: existAppointment.transaction,
      },
      {
        relations: ['assigners', 'createdBy'],
      },
    );
    // For document
    logInputs.push({
      type: LogTypeEnum.DOCUMENT,
      transaction: transaction.id,
      user: user.id,
      activityType: ActivityLogEnum.FILE_ACTION,
      details: {
        id: fileId,
        name: file.originalname,
        direction: Direction.UPLOAD,
        userId: user.id,
        email: user.email,
        role: user.role,
        size: file.size,
        transactionId: transaction.id,
        transactionRef: transaction.reference,
        message: this._loggerService.generateActivityMessage({
          currentTransaction: transaction,
          files: [{ name: file.originalname } as FileEntity],
          subType: LogSubTypeEnum.UPLOAD_FILE,
        }),
      } as IDocumentLog,
    } as unknown as LoggerEntity);
    // For transaction
    logInputs.push({
      type: LogTypeEnum.TRANSACTION,
      transaction: transaction.id,
      user: user.id,
      activityType: ActivityLogEnum.FILE_ACTION,
      details: {
        message: this._loggerService.generateActivityMessage({
          currentTransaction: transaction,
          files: [{ name: file.originalname } as FileEntity],
          subType: LogSubTypeEnum.ADD_DOC_TRANSACTION,
        }),
      } as IDocumentLog,
    } as unknown as LoggerEntity);
    // Notification
    transaction.assigners.forEach((assigner) => {
      void this._notificationService.create({
        title: 'Document uploaded',
        description: `A document uploaded (${file.originalname}). Go to transaction?`,
        receiver: assigner.id,
        type: NotificationType.DIRECT_MESSAGE,
        link: `/transaction/${transaction.id}`,
      });
    });
    void this._documentService.sendUploadDocToNotary(
      [appointmentId],
      'Document uploaded',
      `A document uploaded (${file.originalname}). Go to appointment?`,
    );

    await this._loggerService.createMany(logInputs);
    return this.create(createdInput as any);
  }

  public async create(doc: DeepPartial<NotaryUploadDocumentEntity>): Promise<NotaryUploadDocumentEntity> {
    if (typeof doc.details === 'string') {
      doc.details = JSON.parse(doc.details);
    }
    const saveEntity = this.repository.create(doc);

    const errors = await validate(saveEntity);
    if (errors.length) {
      throw new BadRequestException(JSON.stringify(errors[0].constraints));
    }

    return this.repository.save(saveEntity as any) as any;
  }

  /**
   *
   * @param filter
   * @param options
   * @returns return returned document with version
   */
  public async findOneLatest(
    filter: Omit<FindConditions<NotaryUploadDocumentEntity>, 'parentDocument'>,
    options?: Omit<FindOneOptions<NotaryUploadDocumentEntity>, 'where'>,
  ): Promise<NotaryUploadDocumentEntity> {
    return this.notaryUploadDocumentRepository.findOne({
      where: {
        ...filter,
        version: filter?.version === null ? null : (filter?.version ?? Raw((alias) => `${alias} IS NOT NULL`)),
      },
      order: {
        version: OrderConstant.DESC,
      },
      ...options,
    }) as any;
  }

  /**
   *
   * @param filter
   * @param options
   * @returns return returned documents with version
   */
  public async findLatest(
    filter: Omit<FindConditions<NotaryUploadDocumentEntity>, 'version' | 'parentDocument'>,
    options?: Omit<FindManyOptions<NotaryUploadDocumentEntity>, 'order' | 'where'>,
  ): Promise<NotaryUploadDocumentEntity[]> {
    const notaryUploadDocuments = await this.notaryUploadDocumentRepository.find({
      where: {
        ...filter,
        version: Raw((alias) => `${alias} IS NOT NULL`),
      },
      ...options,
    });
    return notaryUploadDocuments.map((notaryUploadDocument, index, originNotaryUploadDocuments) => {
      const sameDocuments = originNotaryUploadDocuments.filter(
        (item) => item.file?.name === notaryUploadDocument.file?.name,
      );
      return this.getLatestDocument(sameDocuments);
    });
  }

  /**
   * Get latest document by version or createdAt field
   *
   * @param documents NotaryUploadDocumentEntity[]
   * @returns latest document
   */
  public getLatestDocument(documents: NotaryUploadDocumentEntity[]): NotaryUploadDocumentEntity {
    if (documents.length === 0) {
      return undefined as any;
    }
    const isNonVersionDocument = this.checkIsNonVersionDocuments(documents);
    // If non version documents -> compare follow createdAt field
    if (isNonVersionDocument) {
      return documents.reduce((latestDocument, document) =>
        moment(latestDocument.createdAt).isAfter(document.createdAt) ? latestDocument : document,
      );
    }
    const versionDocuments = documents.filter((document) => Number(document.version) || document.version === 0);
    return versionDocuments.reduce((latestDocument, document) =>
      latestDocument.version > document.version ? latestDocument : document,
    );
  }

  /**
   * Get latest version of document
   * @param appointmentId appointment id
   * @returns latest version or undefined
   */
  public async getLatestVersion(appointmentId: string): Promise<number | undefined> {
    const documents = await this.find({
      where: {
        appointment: appointmentId,
      },
      relations: ['feedbacks'],
    });

    if (documents?.length === 0) {
      return;
    }

    const isNonVersionDocuments = this.checkIsNonVersionDocuments(documents);

    if (isNonVersionDocuments) {
      return;
    }

    const parentDocument = documents.find((doc) => !doc.parentDocument && doc.version === 0);

    if (!parentDocument) {
      return;
    }

    const latestDocument = this.getLatestDocument(documents);

    return latestDocument?.version;
  }

  checkIsNonVersionDocuments(documents: NotaryUploadDocumentEntity[]): boolean {
    return documents.every((document) => isNaN(document?.version) && document?.version !== null);
  }

  async getStreamDocument(fileId: string): Promise<{
    file: FileEntity;
    stream: Readable;
    contentLength: number;
  }> {
    const file = await this._fileService.findById(fileId);
    if (!file) {
      throw new BadRequestException(FileException.NOT_FOUND);
    }

    const contentLength = await this._s3.getContentLength(file.path);
    const stream = this._s3.createDocumentReadStream(file.path);

    return {
      file,
      stream,
      contentLength,
    };
  }

  checkPermissionUploadReturnedDocumentFile(user: UserEntity): void {
    if (user.role !== RoleType.NOTARY) {
      throw new BadRequestException('Only Notary could upload documents');
    }
  }

  /**
   * Check permission of current user to review the document file
   * @param user UserEntity
   * @param fileId file id
   * @returns nothing
   */
  async checkPermissionGetReturnedDocumentFile(user: UserEntity, fileId: string): Promise<void> {
    if (user.role === RoleType.ADMIN) {
      return;
    }

    const returnedDocument = await this.repository
      .createQueryBuilder('returnedDocument')
      .innerJoin('returnedDocument.file', 'file')
      .where('file.id=:id', { id: fileId })
      .getOne();

    if (!returnedDocument) {
      throw new BadRequestException('Document not found');
    }
    const appointment = await this._appointmentService.findOne({
      id: returnedDocument.appointment,
    });
    if (!appointment) {
      throw new BadRequestException('Appointment not found');
    }
    const transaction = await this._transactionService.findOne(
      {
        id: appointment.transaction,
      },
      {
        relations: ['assigners', 'createdBy'],
      },
    );

    if (!transaction) {
      throw new BadRequestException('Transaction not found');
    }

    if (
      // allow 4 roles (admin checked above)
      (user.role !== RoleType.CLIENT && user.role !== RoleType.NOTARY && user.role !== RoleType.SIGNATORY) ||
      // client must be same company
      (user.role === RoleType.CLIENT && user.companyId !== (transaction.createdBy as UserEntity).companyId) ||
      // notary must join appointment
      (user.role === RoleType.NOTARY && appointment.notary !== user.id) ||
      // signatory must join appointment
      (user.role === RoleType.SIGNATORY && !appointment.signatories.some((signatory) => signatory.id === user.id))
    ) {
      throw new UnauthorizedException('Resource restricted');
    }
  }

  /**
   * Check permission of current user to access the document
   * @param user UserEntity
   * @param appointmentId file id
   * @returns nothing
   */
  async checkPermissionGetReturnedDocument(appointmentId: string): Promise<void> {
    const user = getCurrentUser();
    const authFilter: {
      assigners?: string[];
      assignedToNotary?: string;
      company?: string;
      createdBy?: string[];
      locationIds?: string[];
    } = {};
    switch (user.role) {
      case RoleType.NOTARY: {
        authFilter.assignedToNotary = user.id;
        break;
      }
      case RoleType.CLIENT: {
        if (user.companyRole === CompanyRoleType.REGULAR) {
          // check user location
          const locations = await this._usersLocationsService.getLocationsContainUser([user.id]);
          if (locations.length === 0) {
            throw new Error('User does not have any location');
          }
        }

        authFilter.company = user.companyId;
      }
    }
    const [appointments] = await this._appointmentService.findAndCountWithCondition({
      where: {
        ...authFilter,
        id: appointmentId,
      },
    });
    if (appointments.length === 0) {
      throw new Error('Permission denied');
    }
  }
}
