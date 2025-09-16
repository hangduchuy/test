import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';

import { OrderConstant } from '../../../common/constants';
import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import TransactionEntity from '../transaction.entity';

@InputType()
export default class TransactionSortFields extends DefaultSortFields implements PartialSortFields<TransactionEntity> {
  @IsOptional()
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  reference?: OrderConstant;

  @IsOptional()
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  isPaid?: OrderConstant;

  @IsOptional()
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  createdBy?: OrderConstant;

  @IsOptional()
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  fee?: OrderConstant;

  @IsOptional()
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  status?: OrderConstant;
}
