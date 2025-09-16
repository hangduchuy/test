import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('InvoiceDetailInput')
export default class InvoiceDetailInput extends AbstractInput {
  @Field({ nullable: true })
  invoice: string;

  @Field({ nullable: true })
  appointment: string;

  @Field({ nullable: true })
  fee: number;
}
