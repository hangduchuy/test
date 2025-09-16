import { NegotiationStatus } from '@common/constants/negotiation.constant';
import { AbstractDto } from '@common/dto/AbstractDto';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

import NegotiationEntity from '../negotiation.entity';

export default class NegotiationDto extends AbstractDto {
  @IsString()
  assignment: string;

  @IsEnum(NegotiationStatus)
  status: NegotiationStatus;

  @IsString()
  user: string;

  @IsNumber()
  desiredPrice: number;

  @IsString()
  @IsOptional()
  message?: string;

  constructor(negotiationEntity: NegotiationEntity) {
    super(negotiationEntity);

    this.assignment = negotiationEntity.assignment;
    this.status = negotiationEntity.status;
    this.user = negotiationEntity.user;
    this.desiredPrice = negotiationEntity.desiredPrice!;
    this.message = negotiationEntity?.message;
  }
}
