import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import AbstractSort from '@common/dto/AbstractSortField';
import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

import TransactionSortFields from './TransactionSortFields';

@ArgsType()
export default class TransactionArgs extends AbstractArgs implements AbstractSort<TransactionSortFields> {
  @IsOptional()
  @IsEnum(TransactionStatusEnum)
  @Field(() => TransactionStatusEnum, { nullable: true })
  status?: TransactionStatusEnum;

  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  reference?: string;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  @Field(() => [String], { nullable: true })
  assignerIds?: string[];

  @IsOptional()
  @IsUUID()
  @Field({ nullable: true })
  createdBy?: string;

  @IsOptional()
  @IsBoolean()
  @Field({ nullable: true })
  isPaid?: boolean;

  @IsOptional()
  @IsBoolean()
  @Field({ nullable: true })
  withoutNotary?: boolean;

  @IsOptional()
  @IsObject()
  @IsNotEmptyObject()
  @ValidateNested({ each: true })
  @Type(() => TransactionSortFields)
  @Field({ nullable: true })
  order?: TransactionSortFields;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  @Field(() => [String], { nullable: true })
  locationIds?: string[];

  @IsOptional()
  @IsBoolean()
  @Field({ nullable: true })
  onlyMine?: boolean;

  @IsOptional()
  @IsBoolean()
  @Field({ nullable: true })
  requiredScanDoc?: boolean;

  @IsOptional()
  @IsString()
  @Field({ nullable: true })
  query?: string;
}
