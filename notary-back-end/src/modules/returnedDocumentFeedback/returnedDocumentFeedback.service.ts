import { AbstractService } from '@common/abstract.service';
import { DocumentFeedbackConstant } from '@common/constants';
import { AppointmentDocumentStatus } from '@common/constants/appointment.constant';
import { NotificationType } from '@common/constants/notification.constant';
import { RoleType } from '@common/constants/user.constant';
import AppointmentService from '@modules/appointment/appointment.service';
import FileEntity from '@modules/file/file.entity';
import FileService from '@modules/file/file.service';
import NotaryUploadDocumentService from '@modules/notaryUploadDocument/notaryUploadDocument.service';
import NotificationService from '@modules/notification/notification.service';
import { UserEntity } from '@modules/user/user.entity';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AwsS3Service } from '@shared/services/aws-s3.service';
import mime from 'mime-types';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { DeepPartial } from 'typeorm';
import { Repository } from 'typeorm';
import { v4 } from 'uuid';

import ReturnedDocumentFeedbackEntity from './returnedDocumentFeedback.entity';

@Injectable()
export default class ReturnedDocumentFeedbackService extends AbstractService<ReturnedDocumentFeedbackEntity> {
  constructor(
    @InjectRepository(ReturnedDocumentFeedbackEntity)
    private readonly _returnedDocumentFeedbackRepository: Repository<ReturnedDocumentFeedbackEntity>,
    private readonly _s3: AwsS3Service,
    private readonly _fileService: FileService,
    private readonly _notaryUploadDocument: NotaryUploadDocumentService,
    private readonly _appointmentService: AppointmentService,
    private readonly _notificationService: NotificationService,
    private readonly myConfigService: MyConfigService,
  ) {
    super(_returnedDocumentFeedbackRepository);
  }

  async leaveFeedback(
    user: UserEntity,
    doc: DeepPartial<ReturnedDocumentFeedbackEntity>,
    files: Express.Multer.File[],
  ): Promise<ReturnedDocumentFeedbackEntity> {
    try {
      const invalidRoles = [RoleType.SIGNATORY, RoleType.NOTARY];
      const acceptStatus = [DocumentFeedbackConstant.Status.ACCEPTED, DocumentFeedbackConstant.Status.REJECTED];

      if (invalidRoles.includes(user.role)) {
        throw new Error('Permission denied!');
      }
      if (!acceptStatus.includes(doc?.status as any)) {
        throw new Error('Feedback is invalid!');
      }
      if (!doc?.user) {
        doc.user = user.id;
      }

      const returnedDocument = await this._notaryUploadDocument.findOne({
        id: doc?.notaryUploadDocument,
      });
      if (!returnedDocument) {
        throw new Error('Returned Document not found');
      }
      const feedback = await this.create(doc);

      // Upload files for rejected status
      if (doc.status === DocumentFeedbackConstant.Status.REJECTED) {
        // Upload & Insert file
        const fileIds: string[] = [];
        await Promise.all(
          files.map((file) => {
            const fileId = v4();
            fileIds.push(fileId);
            return this._s3.uploadFile({
              Body: file.buffer,
              Key: this._s3.getFilePath(file, fileId),
              ContentType: 'image/jpeg',
            });
          }),
        );
        const fileInputs: FileEntity[] = [];
        fileIds.forEach((fileId, index) => {
          const filePath = this._s3.getFilePath(files[index], fileId);
          fileInputs.push({
            id: fileId,
            user: user.id,
            name: files[index].originalname,
            type: files[index].mimetype,
            path: filePath,
            extension: <string>mime.extension(files[index].mimetype),
            pipeFrom: `${this.myConfigService.data.awsS3.httpsUrl}/${filePath}`,
            thumbnailPipeFrom: 'restricted',
            size: files[index].size,
            returnedDocumentFeedback: feedback.id,
          } as unknown as FileEntity);
        });
        await this._fileService.createMany(fileInputs);
      }
      // Update status for appointment
      const appointment = await this._appointmentService.update(
        { id: returnedDocument.appointment },
        {
          documentStatus: feedback.status as unknown as AppointmentDocumentStatus,
        },
      );
      void this._notificationService.create({
        title: 'Client respond',
        description: 'Client was left a new feedback. Go to appointment?',
        receiver: appointment.notary,
        type: NotificationType.DIRECT_MESSAGE,
        link: `/appointments?new=true&priorityId=${appointment.id}&detail=true&tab=all`,
      });
      return feedback;
    } catch (error) {
      throw new BadRequestException(error?.message || 'Failed');
    }
  }
}
