import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';

import { OrderConstant } from '../../../common/constants';
import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import AppointmentEntity from '../appointment.entity';

@InputType()
export default class AppointmentSortFields extends DefaultSortFields implements PartialSortFields<AppointmentEntity> {
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  status: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  type: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  date: OrderConstant = OrderConstant.ASC;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  duration: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  location: OrderConstant;
}
