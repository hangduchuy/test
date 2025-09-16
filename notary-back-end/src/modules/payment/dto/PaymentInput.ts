import { PaymentMethod } from '@common/constants/payment.constants';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('PaymentInput')
export default class PaymentInput extends AbstractInput {
  @Field(() => PaymentMethod, { nullable: true })
  method: PaymentMethod;

  @Field({ nullable: true })
  reference: string;

  @Field({ nullable: true })
  amount: number;

  @Field({ nullable: true })
  invoice: string;
}
