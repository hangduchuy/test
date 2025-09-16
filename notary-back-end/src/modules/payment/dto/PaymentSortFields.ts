import { OrderConstant } from '@common/constants';
import { DefaultSortFields } from '@common/dto/AbstractSortField';
import { PartialSortFields } from '@common/types';
import PaymentEntity from '@modules/payment/payment.entity';
import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';

@InputType()
export default class PaymentSortFields extends DefaultSortFields implements PartialSortFields<PaymentEntity> {
  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  method: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  reference: OrderConstant;

  @IsEnum(OrderConstant)
  @Field(() => OrderConstant, { nullable: true })
  amount: OrderConstant;
}
