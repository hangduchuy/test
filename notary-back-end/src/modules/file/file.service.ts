import { AbstractService } from '@common/abstract.service';
import { DocumentConstant } from '@common/constants';
import { ActivityLogEnum, LogSubTypeEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { getCurrentUser } from '@common/utils/request-context';
import { ISignedUrlFileInput } from '@interfaces/IFile';
import AppointmentService from '@modules/appointment/appointment.service';
import CompanyService from '@modules/company/company.service';
import DocumentEntity from '@modules/document/document.entity';
import DocumentService from '@modules/document/document.service';
import LoggerService from '@modules/logger/logger.service';
import TransactionService from '@modules/transaction/transaction.service';
import { UserEntity } from '@modules/user/user.entity';
import { UserService } from '@modules/user/user.service';
import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AwsS3Service } from '@shared/services/aws-s3.service';
import { FedExService } from '@shared/services/fedEx.service';
import { validate } from 'class-validator';
import DataLoader from 'dataloader';
import { DeepPartial, DeleteResult, FindConditions, In, Repository } from 'typeorm';

import FileInput from './dto/FileInput';
import SignedUrlDto from './dto/SignedUrlFileDto';
import FileEntity from './file.entity';

@Injectable()
export default class FileService extends AbstractService<FileEntity> {
  constructor(
    @InjectRepository(FileEntity)
    public readonly fileRepository: Repository<FileEntity>,
    private readonly _s3Service: AwsS3Service,
    @Inject(forwardRef(() => UserService))
    private readonly _userService: UserService,
    @Inject(forwardRef(() => CompanyService))
    public readonly companyService: CompanyService,
    @Inject(forwardRef(() => DocumentService))
    public readonly documentService: DocumentService,
    @Inject(forwardRef(() => AppointmentService))
    public readonly appointmentService: AppointmentService,
    public readonly transactionService: TransactionService,
    public readonly loggerService: LoggerService,
    public readonly fedExService: FedExService,
  ) {
    super(fileRepository);
  }

  public async createSignedUrl(file: ISignedUrlFileInput): Promise<SignedUrlDto> {
    const signedUrl = await this._s3Service.getSignedUrl({
      filename: file.name,
      filetype: file.type,
      userId: file.userId as any,
    });

    if (signedUrl.success) {
      const newFile = await this.create({
        user: file.userId,
        document: (file.documentId as any) || null,
        name: file.name,
        path: signedUrl.path,
        pipeFrom: signedUrl.pipeFrom,
        thumbnailPipeFrom: signedUrl.thumbnailPipeFrom,
        type: file.type,
        extension: file.name.split('.').pop(),
        order: file.order,
      });

      if (file.isAvatar) {
        if (file.companyId) {
          // update company's avatar
          void this.companyService.update({ id: file.companyId }, { avatar: newFile.id });
        } else {
          // update user's avatar
          void this._userService.update({ id: file.userId }, { avatar: newFile as any });
        }
      }

      return { ...signedUrl, id: newFile.id, order: newFile.order };
    }

    return signedUrl;
  }

  async generateRemoveMessage(file: FileEntity, user: UserEntity): Promise<void> {
    const document = file?.document as unknown as DocumentEntity;
    if (document?.transaction) {
      const transaction = await this.transactionService.findById(document.transaction);
      void this.loggerService.create({
        type: LogTypeEnum.TRANSACTION,
        transaction: transaction.id,
        user: user.id,
        activityType: ActivityLogEnum.FILE_ACTION,
        details: {
          message: this.loggerService.generateActivityMessage({
            files: [file],
            currentTransaction: transaction,
            subType: LogSubTypeEnum.DELETE_DOC_TRANSACTION,
          }) as any,
        },
      });
    }
  }

  async preRemoving(filter: FindConditions<FileEntity>, user: UserEntity): Promise<void> {
    const file = await this.findOne(filter, { relations: ['document'] });
    // generate removing message
    await this.generateRemoveMessage(file, user);
    // check if file is shipping label => cancel shipment
    if ((file?.document as unknown as DocumentEntity)?.subType === DocumentConstant.SubType.SHIPPING_LABEL) {
      try {
        await this.fedExService.cancelShipment(
          file?.details?.accountNo as string,
          file?.details?.trackingNumber as string,
        );
        // eslint-disable-next-line no-empty
      } catch (_err) {}
    }
  }

  public async delete(filters: FindConditions<FileEntity> | string[] | string): Promise<DeleteResult> {
    const user = getCurrentUser();
    if (typeof filters === 'string') {
      // id
      await this.preRemoving({ id: filters }, user);
    } else if (Array.isArray(filters)) {
      // ids
      for (const id of filters) {
        await this.preRemoving({ id }, user);
      }
    } else {
      // object
      await this.preRemoving(filters, user);
    }
    return this.repository.softDelete(filters);
  }

  async update(
    filter: FindConditions<FileEntity>,
    updatedDoc: DeepPartial<FileEntity> & FileInput,
  ): Promise<FileEntity> {
    try {
      const doc = await this.findOne(filter, { relations: ['appointments', 'appointments.files'] });
      const { appointmentIds, ...restDoc } = updatedDoc;
      Object.keys(restDoc).forEach((key) => {
        (doc as any)[key] = (updatedDoc as any)[key];
      });

      const errors = await validate(doc);
      if (errors.length) {
        throw new BadRequestException(JSON.stringify(errors[0].constraints));
      }

      const updatedFile = await this.repository.save(doc as any);

      // Remove file from appointments that are not assigned and assign to new appointment
      if (appointmentIds) {
        const appointments = await this.appointmentService.find({
          where: { id: In(appointmentIds) },
          relations: ['files'],
        });
        // Filter for appointments that have been withdrawn from this document.
        const filteredAppointments =
          appointmentIds.length > 0
            ? doc.appointments.filter(
                (docAppointment) => !appointments.some((appointment) => appointment.id === docAppointment.id),
              )
            : doc.appointments;

        const fileRemoveAppointmentFilters = filteredAppointments.map((appointment) => ({ id: appointment.id }));
        const restFiles = filteredAppointments.map((appointment) => ({
          files: appointment.files?.filter((file) => file.id !== doc.id),
        }));
        // Filter for appointments added from this document.
        const filters = appointments.map((appointment) => ({ id: appointment.id }));
        const filesUpdate = appointments.map((appointment) => {
          const existingFile = appointment.files.map((file) => ({ id: file.id }));
          return {
            files: [...existingFile, { id: doc.id }],
          };
        });
        await Promise.all([
          this.appointmentService.updateMany(fileRemoveAppointmentFilters, restFiles as any),
          this.appointmentService.updateMany(filters, filesUpdate),
        ]);
      }
      return updatedFile;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getAvatarsByUserIds(userIds: string[]): Promise<FileEntity[]> {
    const avatars = await this.createQueryBuilder()
      .addSelect(['avatarUser.id'])
      .innerJoin(`${this.entityAlias}.avatarUser`, 'avatarUser')
      .where('avatarUser.id IN(:...userIds)', { userIds })
      .getMany();

    return userIds.map((userId) => avatars.find((avatar) => (avatar as any).avatarUser.id === userId) || null) as any;
  }

  async getByDocumentIds(documentIds: string[]): Promise<FileEntity[][]> {
    const files = await this.find({
      document: In(documentIds),
    });

    return documentIds.map((documentId) => files.filter((file) => file.document === documentId));
  }

  createLoader() {
    return {
      getAvatarByUserIds: new DataLoader((userIds: string[]) => this.getAvatarsByUserIds(userIds)),
      getByDocumentIds: new DataLoader((userIds: string[]) => this.getByDocumentIds(userIds)),
    };
  }
}
