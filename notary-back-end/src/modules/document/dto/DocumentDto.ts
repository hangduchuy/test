'use strict';

import { ApiProperty } from '@nestjs/swagger';

import { DocumentConstant } from '../../../common/constants';
import { AbstractDto } from '../../../common/dto/AbstractDto';
import DocumentEntity from '../document.entity';

export default class DocumentDto extends AbstractDto {
  @ApiProperty({ enum: DocumentConstant })
  type: DocumentConstant.Type;

  @ApiProperty({ enum: DocumentConstant })
  subType: DocumentConstant.SubType;

  @ApiProperty({ enum: DocumentConstant })
  status: DocumentConstant.Status;

  @ApiProperty()
  details: any;

  @ApiProperty()
  transaction?: string;

  constructor(document: DocumentEntity) {
    super(document);

    this.type = document.type;
    this.subType = document.subType;
    this.status = document.status;
    this.details = typeof document.details === 'string' ? JSON.parse(document.details) : document.details || {};
    this.transaction = document.transaction;
  }
}
