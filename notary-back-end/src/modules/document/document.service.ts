import { DocumentConstant } from '@common/constants';
import { AppointmentDocumentStatus, AppointmentStatus } from '@common/constants/appointment.constant';
import { Direction } from '@common/constants/document.constant';
import { ActivityLogEnum, LogLevelEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { NotificationType } from '@common/constants/notification.constant';
import { RoleType } from '@common/constants/user.constant';
import { FileException } from '@common/errors';
import { AppointmentException } from '@common/errors/appointment.exception';
import { getCurrentUser } from '@common/utils/request-context';
import { IDocumentLog } from '@interfaces/ILogger';
import AppointmentService from '@modules/appointment/appointment.service';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import LoggerEntity from '@modules/logger/logger.entity';
import LoggerService from '@modules/logger/logger.service';
import NotificationService from '@modules/notification/notification.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AwsS3Service } from '@shared/services/aws-s3.service';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import mime from 'mime-types';
import { Readable } from 'stream';
import { Brackets, DeepPartial, In, Repository } from 'typeorm';
import { v4 } from 'uuid';

import { AbstractService } from '../../common/abstract.service';
import DocumentEntity from './document.entity';
import DocumentInput from './dto/DocumentInput';

@Injectable()
export default class DocumentService extends AbstractService<DocumentEntity> {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly _documentRepository: Repository<DocumentEntity>,
    @Inject(forwardRef(() => TransactionService))
    public readonly transactionService: TransactionService,
    @Inject(forwardRef(() => AppointmentService))
    public readonly appointmentService: AppointmentService,
    public readonly s3: AwsS3Service,
    @Inject(forwardRef(() => FileService))
    public readonly fileService: FileService,
    public readonly loggerService: LoggerService,
    public readonly notificationService: NotificationService,
  ) {
    super(_documentRepository);
  }

  async sendUploadDocToNotary(appointmentIds: string[], title: string, description: string): Promise<void> {
    const allAppointments = await this.appointmentService.find({
      where: { id: In(appointmentIds) },
    });
    allAppointments.forEach((app) => {
      if (app.notary) {
        void this.notificationService.create({
          title,
          description,
          receiver: app.notary,
          type: NotificationType.DIRECT_MESSAGE,
          link: `/appointments?new=true&priorityId=${app.id}&detail=true&tab=all`,
        });
      }
    });
  }

  /**
   * Upload documents (files) that relate to transaction to S3\
   * If documentId is provided => add new files to existing document\
   * Otherwise => create new document entity and add new files\
   * file name format: id.extension
   * !Note: 1 transaction - 3 document (COMMON, SCANNED, SHIPPING_LABEL)
   * @param user UserEntity
   * @param transactionId string
   * @param files Express.Multer.File[]
   * @param subType DocumentConstant.SubType
   * @param appointmentIds string[]
   * @param details any
   */
  async uploadDocuments(
    transactionId: string,
    files: Express.Multer.File[],
    subType: DocumentConstant.SubType,
    appointmentIds: string[] = [],
    details: any = { description: "transaction's documents" },
  ): Promise<DocumentEntity> {
    // WARNING: This function need to be refactored, the logic's too complicated
    const user = getCurrentUser();

    // check relations
    const transaction = await this.transactionService.findOne({ id: transactionId }, { relations: ['assigners'] });
    if (!user || !transaction) {
      // this is useful to check relation / role
      throw new ForbiddenException('Permission denied or Cannot found transaction');
    }
    if (user.role !== RoleType.NOTARY && user.role !== RoleType.CLIENT) {
      throw new ForbiddenException('Only Notary & Client can use this API');
    }
    if (
      user.role === RoleType.NOTARY &&
      subType !== DocumentConstant.SubType.SCANNED &&
      subType !== DocumentConstant.SubType.SHIPPING_LABEL
    ) {
      throw new ForbiddenException('Notary only upload scanned documents');
    }
    if (
      user.role === RoleType.CLIENT &&
      subType !== DocumentConstant.SubType.COMMON &&
      subType !== DocumentConstant.SubType.SHIPPING_LABEL
    ) {
      throw new ForbiddenException('Client only upload NORMAL/SHIPPING LABEL documents');
    }
    // Cannot add initial document to appointment after it has been completed.
    const isCreateInitialDocument = user.role === RoleType.CLIENT && subType === DocumentConstant.SubType.COMMON;
    if (appointmentIds.length > 0 && isCreateInitialDocument) {
      const appointments = await this.appointmentService
        .createQueryBuilder('appointment')
        .where('appointment.id IN (:...appointmentIds)', { appointmentIds })
        .andWhere(
          new Brackets((queryBuilder) => {
            queryBuilder.where('appointment.status = :appointmentStatus', {
              appointmentStatus: AppointmentStatus.COMPLETED,
            });
            queryBuilder.orWhere('appointment.documentStatus IN (:...appointmentDocumentStatuses)', {
              appointmentDocumentStatuses: [AppointmentDocumentStatus.MAILED, AppointmentDocumentStatus.ACCEPTED],
            });
          }),
        )
        .getMany();
      if (appointments.length > 0) {
        throw new BadRequestException(AppointmentException.CAN_NOT_ADD_INITIAL_DOCUMENT);
      }
    }
    // create document
    const documents = await this.find({ transaction: transactionId });
    let document = documents.find((d) => d.subType === subType);

    if (!document) {
      const createdInput = {
        subType,
        details,
        user: user.id,
        transaction: transactionId,
        type: DocumentConstant.Type.TRANSACTION,
      } as DocumentInput;
      document = await this.create(createdInput as any);
    }

    if (subType === DocumentConstant.SubType.SHIPPING_LABEL) {
      if (files.length !== 1 || appointmentIds.length !== 1) {
        throw new BadRequestException('Only upload single label per appointment');
      }
      const appointment = await this.appointmentService.findById(appointmentIds[0], { relations: ['files'] });
      if (!appointment) {
        throw new InternalServerErrorException('Appointment not found');
      }
      // delete old label file of appointment
      if (appointment.files?.length > 0) {
        const appointmentFiles = await this.fileService.fileRepository.find({
          where: { id: In(appointment.files.map((f) => f.id)) },
          relations: ['document'],
        });
        const replacedFiles = appointmentFiles.filter(
          (f) => (f.document as unknown as DocumentEntity)?.subType === DocumentConstant.SubType.SHIPPING_LABEL,
        );
        if (replacedFiles.length > 0) {
          // just delete these files
          await this.fileService.delete(replacedFiles.map((f) => f.id));
        }
      }
    }

    // upload file
    const fileIds: string[] = [];
    await Promise.all(
      files.map((file) => {
        const fileId = v4();
        fileIds.push(fileId);
        return this.s3.uploadDocument(file, fileId);
      }),
    );

    // create file entity & logs
    const fileInputs: FileEntity[] = [];
    const logInputs: LoggerEntity[] = [];
    fileIds.forEach((fileId, ind) => {
      fileInputs.push({
        details,
        id: fileId,
        user: user.id,
        document: document!.id,
        name: files[ind].originalname,
        type: files[ind].mimetype,
        path: this.s3.getDocumentPath(files[ind], fileId),
        extension: <string>mime.extension(files[ind].mimetype),
        pipeFrom: 'restricted',
        thumbnailPipeFrom: 'restricted',
        size: files[ind].size,
      } as unknown as FileEntity);
      // for upload file
      logInputs.push({
        type: LogTypeEnum.DOCUMENT,
        transaction: transaction.id,
        user: user.id,
        activityType: ActivityLogEnum.FILE_ACTION,
        details: {
          id: fileId,
          name: files[ind].originalname,
          direction: Direction.UPLOAD,
          userId: user.id,
          email: user.email,
          role: user.role,
          size: files[ind].size,
          transactionId: transaction.id,
          transactionRef: transaction.reference,
          message: this.loggerService.generateActivityMessage({
            currentTransaction: transaction,
            files: [{ name: files[ind].originalname } as FileEntity],
            subType: LogSubTypeEnum.UPLOAD_FILE,
          }),
        } as IDocumentLog,
      } as unknown as LoggerEntity);
      // for adding to transaction
      logInputs.push({
        type: LogTypeEnum.TRANSACTION,
        transaction: transaction.id,
        user: user.id,
        activityType: ActivityLogEnum.FILE_ACTION,
        details: {
          message: this.loggerService.generateActivityMessage({
            currentTransaction: transaction,
            files: [{ name: files[ind].originalname } as FileEntity],
            subType: LogSubTypeEnum.ADD_DOC_TRANSACTION,
          }),
        } as IDocumentLog,
      } as unknown as LoggerEntity);
      // for notification
      if (subType === DocumentConstant.SubType.COMMON || subType === DocumentConstant.SubType.SCANNED) {
        // send to assigners + notaries
        transaction.assigners.forEach((assigner) => {
          void this.notificationService.create({
            title: 'Document uploaded',
            description: `A document uploaded (${files[ind].originalname}). Go to transaction?`,
            receiver: assigner.id,
            type: NotificationType.DIRECT_MESSAGE,
            link: `/transaction/${transaction.id}`,
          });
        });
        if (appointmentIds.length > 0) {
          void this.sendUploadDocToNotary(
            appointmentIds,
            'Document uploaded',
            `A document uploaded (${files[ind].originalname}). Go to appointment?`,
          );
        }
      }
      if (subType === DocumentConstant.SubType.SHIPPING_LABEL) {
        // send to notary (user)
        void this.notificationService.create({
          title: 'Shipping label generated',
          description: 'Go to appointment?',
          receiver: user.id,
          type: NotificationType.DIRECT_MESSAGE,
          link: `/appointments?new=true&priorityId=${appointmentIds[0]}&detail=true&tab=all`,
        });
      }
    });
    const newFiles = await this.fileService.createMany(fileInputs);
    await this.loggerService.createMany(logInputs);
    if (appointmentIds.length > 0) {
      const appointments = await this.appointmentService.find({
        where: { id: In(appointmentIds) },
        relations: ['files'],
      });

      const updateAppointmentPromises = appointments.map((appointment) => {
        return this.appointmentService.save({
          ...appointment,
          files: [...appointment.files, ...newFiles],
        });
      });

      await Promise.all(updateAppointmentPromises);
    }

    return document;
  }

  async getStreamDocument(fileId: string): Promise<{
    file: FileEntity;
    stream: Readable;
    contentLength: number;
  }> {
    const file = await this.fileService.findById(fileId);
    if (!file) {
      throw new BadRequestException(FileException.NOT_FOUND);
    }

    const contentLength = await this.s3.getContentLength(file.path);
    const stream = this.s3.createDocumentReadStream(file.path);
    // return stream src
    return {
      file,
      stream,
      contentLength,
    };
  }

  async logDocumentActivity(file: FileEntity, user: UserEntity) {
    const document = await this._documentRepository.findOne(file.document, {
      relations: ['transaction'],
    });
    if (!document) {
      throw new BadRequestException(FileException.INVALID);
    }

    const transaction = document.transaction as unknown as TransactionEntity;
    await this.loggerService.create({
      level: LogLevelEnum.INFO,
      type: LogTypeEnum.DOCUMENT,
      transaction: transaction.id,
      user: user.id,
      activityType: ActivityLogEnum.FILE_ACTION,
      details: {
        id: file.id,
        name: file.name,
        direction: Direction.DOWNLOAD,
        userId: user.id,
        email: user.email,
        role: user.role,
        size: file.size,
        transactionId: transaction.id,
        transactionRef: transaction.reference,
        message: this.loggerService.generateActivityMessage({
          currentTransaction: transaction,
          files: [file],
          subType: LogSubTypeEnum.DOWNLOAD_FILE,
          client: user,
        }),
      },
    });
  }

  public async create(doc: DeepPartial<DocumentEntity>): Promise<DocumentEntity> {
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
   * Throw error directly. Check permission before get file
   * @param user
   * @param id file id
   */
  async checkPermissionGetDocument(user: UserEntity, id: string): Promise<void> {
    if (user.role === RoleType.ADMIN) {
      return;
    }
    const file = await this.fileService.findById(id, { relations: ['document', 'appointments'] });
    if (!file) {
      throw new BadRequestException('File not found');
    }
    const document = file.document as unknown as DocumentEntity;
    if (document.subType === DocumentConstant.SubType.SHIPPING_LABEL && user.role !== RoleType.NOTARY) {
      throw new UnauthorizedException('Only Notary & System Admin could get shipping label');
    }
    const transaction = await this.transactionService.findById(document.transaction, {
      relations: ['assigners', 'createdBy'],
    });

    if (
      // allow 4 roles (admin checked above)
      (user.role !== RoleType.CLIENT && user.role !== RoleType.NOTARY && user.role !== RoleType.SIGNATORY) ||
      // client must be same company
      (user.role === RoleType.CLIENT && user.companyId !== (transaction.createdBy as UserEntity).companyId) ||
      // notary must join appointment
      (user.role === RoleType.NOTARY && !file.appointments.some((appointment) => appointment.notary === user.id)) ||
      // signatory must join appointment
      (user.role === RoleType.SIGNATORY &&
        !file.appointments.some((appointment) => appointment.signatories.some((signatory) => signatory.id === user.id)))
    ) {
      throw new UnauthorizedException('Resource restricted');
    }
  }

  /**
   * Throw error directly. Check permission before upload file
   * @param user
   * @param transactionId
   * @param appointmentIds
   * @param subType
   */
  async checkPermissionUploadDocument(
    transactionId: string,
    appointmentIds: string[],
    subType: DocumentConstant.SubType,
  ): Promise<void> {
    const user = getCurrentUser();
    if (user.role !== RoleType.NOTARY && subType === DocumentConstant.SubType.SCANNED) {
      throw new BadRequestException('Only Notary could upload scanned documents');
    }
    const transaction = await this.transactionService.findById(transactionId, {
      relations: ['createdBy', 'appointments'],
    });
    if (user.role === RoleType.CLIENT && (transaction.createdBy as UserEntity).companyId !== user.companyId) {
      throw new UnauthorizedException('Resource restricted');
    }
    if (appointmentIds.length === 0 && user.role === RoleType.NOTARY) {
      throw new BadRequestException('Appointment ids required');
    }
    if (appointmentIds.length > 0) {
      appointmentIds.forEach((id) => {
        if (!transaction.appointments.some((a) => a.id === id)) {
          throw new BadRequestException('Appointments do not belong to transaction');
        }
      });
      const appointments = await this.appointmentService.find({ id: In(appointmentIds) });
      if (user.role === RoleType.NOTARY && !appointments.some((a) => a.notary === user.id)) {
        throw new UnauthorizedException('Resource restricted');
      }
    }
  }

  async getByTransactionIds(transactionIds: string[]): Promise<DocumentEntity[][]> {
    const documents = await this.find({
      transaction: In(transactionIds),
    });

    return transactionIds.map((transactionId) =>
      documents.filter((document) => document.transaction === transactionId),
    );
  }

  createLoader() {
    return {
      getByTransactionIds: new DataLoader((transactionIds: string[]) => this.getByTransactionIds(transactionIds)),
    };
  }
}
