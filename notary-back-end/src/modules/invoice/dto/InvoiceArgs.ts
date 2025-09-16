import { InvoiceType } from '@common/constants/invoice.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import InvoiceSortFields from './InvoiceSortFields';

@ArgsType()
export default class InvoiceArgs extends AbstractArgs {
  @Field(() => InvoiceType, { nullable: true })
  type: InvoiceType;

  @Field({ nullable: true })
  transaction: string;

  @Field({ nullable: true })
  invoiceId: string;

  @Field({ nullable: true })
  hasBalance: boolean;

  @Field({ nullable: true })
  order?: InvoiceSortFields;

  @Field({ nullable: true })
  company: string;

  @Field({ nullable: true })
  notary: string;

  @Field({ nullable: true })
  target: string;
}
