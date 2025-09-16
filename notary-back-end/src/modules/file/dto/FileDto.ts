'use strict';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { AbstractDto } from '../../../common/dto/AbstractDto';
import FileEntity from '../file.entity';

export default class FileDto extends AbstractDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  type: string;

  @ApiPropertyOptional()
  extension?: string;

  @ApiProperty()
  path: string;

  @ApiProperty()
  pipeFrom: string;

  @ApiProperty()
  thumbnailPipeFrom: string;

  @ApiProperty()
  details: any;

  @ApiProperty()
  size: number;

  constructor(file: FileEntity) {
    super(file);
    this.name = file.name;
    this.type = file.type;
    this.extension = file.extension;
    this.path = file.path;
    this.pipeFrom = file.pipeFrom;
    this.thumbnailPipeFrom = file.thumbnailPipeFrom;
    this.details = file.details || {};
    this.size = file.size;
  }
}
