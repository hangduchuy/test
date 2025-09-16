import { PaymentMethod } from '@common/constants/payment.constants';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import PaymentSortFields from './PaymentSortFields';

@ArgsType()
export default class PaymentArgs extends AbstractArgs {
  @Field(() => PaymentMethod, { nullable: true })
  method: PaymentMethod;

  @Field({ nullable: true })
  reference: string;

  @Field({ nullable: true })
  amount: number;

  @Field({ nullable: true })
  order?: PaymentSortFields;
}
