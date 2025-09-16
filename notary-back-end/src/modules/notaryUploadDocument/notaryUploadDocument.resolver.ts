import { DocumentFeedbackConstant, OrderConstant } from '@common/constants';
import { AppointmentDocumentStatus } from '@common/constants/appointment.constant';
import AppointmentEntity from '@modules/appointment/appointment.entity';
import AppointmentService from '@modules/appointment/appointment.service';
import FileEntity from '@modules/file/file.entity';
import ReturnedDocumentFeedbackDto from '@modules/returnedDocumentFeedback/dto/ReturnedDocumentFeedbackDto';
import ReturnedDocumentFeedbackEntity from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.entity';
import ReturnedDocumentFeedbackService from '@modules/returnedDocumentFeedback/returnedDocumentFeedback.service';
import { BadRequestException } from '@nestjs/common';
import { Args, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { Raw } from 'typeorm';

import AbstractResolverFactory from '../../common/abstract.resolver';
import FileDto from '../file/dto/FileDto';
import FileService from '../file/file.service';
import NotaryUploadDocumentArgs from './dto/NotaryUploadDocumentArgs';
import NotaryUploadDocumentDto from './dto/NotaryUploadDocumentDto';
import NotaryUploadDocumentInput from './dto/NotaryUploadDocumentInput';
import NotaryUploadDocumentEntity from './notaryUploadDocument.entity';
import NotaryUploadDocumentService from './notaryUploadDocument.service';

const abstractResolver = AbstractResolverFactory(
  NotaryUploadDocumentEntity,
  NotaryUploadDocumentArgs,
  NotaryUploadDocumentInput,
);

@Resolver(() => NotaryUploadDocumentEntity)
export default class NotaryUploadDocumentResolver extends abstractResolver {
  constructor(
    private readonly _notaryUploadDocumentService: NotaryUploadDocumentService,
    private readonly _fileService: FileService,
    private readonly _appointmentService: AppointmentService,
    private readonly _returnedDocumentFeedbackService: ReturnedDocumentFeedbackService,
  ) {
    super(_notaryUploadDocumentService);
  }

  @ResolveField(() => FileEntity, { nullable: true })
  async file(@Parent() returnedDocument: NotaryUploadDocumentEntity): Promise<FileDto> {
    const document = await this._notaryUploadDocumentService.findOne(
      { id: returnedDocument.id },
      { relations: ['file'] },
    );
    return document?.file && (await this._fileService.findOne({ id: document.file.id }));
  }

  @ResolveField(() => AppointmentEntity, { nullable: true })
  async appointment(@Parent() returnedDocument: NotaryUploadDocumentEntity) {
    return this._appointmentService.findOne({ id: returnedDocument.appointment });
  }

  @ResolveField(() => [Number], { nullable: true })
  async allVersion(@Parent() returnedDocument: NotaryUploadDocumentEntity): Promise<number[]> {
    const appointment = await this._appointmentService.findOne({ id: returnedDocument.appointment });
    if (appointment?.documentStatus === AppointmentDocumentStatus.UPLOADED) {
      return [];
    }
    const returnedDocuments = await this._notaryUploadDocumentService.find({
      where: {
        appointment: returnedDocument.appointment,
        version: Raw((alias) => `${alias} IS NOT NULL`),
      },
      order: {
        version: OrderConstant.DESC,
      },
    });
    const versions = returnedDocuments.map((document) => document?.version);
    return versions;
  }

  @ResolveField(() => String, { nullable: true })
  async status(
    @Parent() returnedDocument: NotaryUploadDocumentEntity,
  ): Promise<AppointmentDocumentStatus | DocumentFeedbackConstant.Status> {
    const appointment = await this._appointmentService.findOne({ id: returnedDocument.appointment });

    const feedback = await this._returnedDocumentFeedbackService.findOne({
      notaryUploadDocument: returnedDocument.id,
    });

    return appointment?.documentStatus === AppointmentDocumentStatus.MAILED &&
      feedback?.status === DocumentFeedbackConstant.Status.ACCEPTED
      ? AppointmentDocumentStatus.MAILED
      : feedback?.status || AppointmentDocumentStatus.SCANNED;
  }

  @ResolveField(() => Date, { nullable: true })
  async statusUpdatedAt(@Parent() returnedDocument: NotaryUploadDocumentEntity): Promise<Date> {
    const appointment = await this._appointmentService.findOne({ id: returnedDocument.appointment });

    const feedback = await this._returnedDocumentFeedbackService.findOne({
      notaryUploadDocument: returnedDocument?.id,
    });
    return appointment?.documentStatus === AppointmentDocumentStatus.MAILED &&
      feedback?.status === DocumentFeedbackConstant.Status.ACCEPTED
      ? appointment?.updatedAt
      : feedback?.createdAt || returnedDocument.updatedAt;
  }

  @ResolveField(() => ReturnedDocumentFeedbackEntity, { nullable: true })
  async feedback(@Parent() returnedDocument: NotaryUploadDocumentEntity): Promise<ReturnedDocumentFeedbackDto> {
    const feedback = await this._returnedDocumentFeedbackService.findOne({
      notaryUploadDocument: returnedDocument.id,
    });
    return feedback;
  }

  @Query(() => NotaryUploadDocumentEntity, { name: 'findOneReturnedDocument', nullable: true })
  async findOneReturnedDocument(
    @Args({ name: 'appointment' }) appointmentId: string,
    @Args({ name: 'version', nullable: true }) version: number,
  ): Promise<NotaryUploadDocumentDto> {
    try {
      await this._notaryUploadDocumentService.checkPermissionGetReturnedDocument(appointmentId);

      const versionFilter = !isNaN(version) && { version };
      // If don't have version,this will return latest version
      const returnedDocument = await this._notaryUploadDocumentService.findOneLatest(
        {
          appointment: appointmentId,
          ...versionFilter,
        },
        {
          relations: ['file', 'feedbacks'],
        },
      );

      return returnedDocument;
    } catch (error) {
      throw new BadRequestException(error.message || 'Failed');
    }
  }
}
