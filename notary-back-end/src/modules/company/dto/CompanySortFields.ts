import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';

import { OrderConstant } from '../../../common/constants';
import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import CompanyEntity from '../company.entity';

@InputType()
export default class CompanySortFields extends DefaultSortFields implements PartialSortFields<CompanyEntity> {
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  name: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  appointmentCount: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  total: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  paid: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  balance: OrderConstant;
}
