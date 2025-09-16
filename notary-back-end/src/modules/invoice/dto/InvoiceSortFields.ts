import { OrderConstant } from '@common/constants';
import { DefaultSortFields } from '@common/dto/AbstractSortField';
import { PartialSortFields } from '@common/types';
import InvoiceEntity from '@modules/payment/payment.entity';
import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';

@InputType()
export default class InvoiceSortFields extends DefaultSortFields implements PartialSortFields<InvoiceEntity> {
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  balance: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  total: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  paid: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  numAppointments: OrderConstant;
}
