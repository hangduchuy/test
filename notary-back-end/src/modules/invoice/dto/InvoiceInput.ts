import { InvoiceType } from '@common/constants/invoice.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('InvoiceInput')
export default class InvoiceInput extends AbstractInput {
  @Field(() => InvoiceType, { nullable: true })
  type: InvoiceType;

  @Field({ nullable: true })
  transaction: string;

  @Field({ nullable: true })
  invoiceId: string;

  @Field({ nullable: true })
  company: string;

  @Field({ nullable: true })
  notary: string;

  appointmentDate: string;
}
