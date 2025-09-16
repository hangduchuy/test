import { DocumentConstant } from '@common/constants';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export default class DocumentUploadDto {
  constructor(input?: any) {
    this.subType = input?.subType;
    this.transactionId = input?.transactionId;
    this.appointmentIds = input?.appointmentIds;
    this.details = input?.details;
  }

  @ApiProperty({ enum: DocumentConstant })
  @IsEnum(DocumentConstant.SubType)
  @IsNotEmpty()
  subType: DocumentConstant.SubType;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  transactionId: string;

  @ApiProperty()
  @IsString()
  appointmentIds: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  details: string;
}
