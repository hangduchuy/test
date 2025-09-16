'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { AbstractDto } from '../../../common/dto/AbstractDto';
import NotaryUploadDocumentEntity from '../notaryUploadDocument.entity';

export default class NotaryUploadDocumentDto extends AbstractDto {
  @ApiProperty()
  details: unknown;

  @ApiProperty()
  appointment?: string;

  @ApiProperty()
  parentDocument?: string;

  @ApiProperty()
  version?: number;

  constructor(notaryUploadDocumentEntity: NotaryUploadDocumentEntity) {
    super(notaryUploadDocumentEntity);

    this.details =
      typeof notaryUploadDocumentEntity.details === 'string'
        ? JSON.parse(notaryUploadDocumentEntity.details)
        : notaryUploadDocumentEntity.details || {};
    this.appointment = notaryUploadDocumentEntity.appointment;
    this.parentDocument = notaryUploadDocumentEntity.parentDocument;
    this.version = notaryUploadDocumentEntity.version;
  }
}
