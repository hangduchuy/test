import { TransactionStatusEnum } from '@common/constants/transaction.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import UserInput from '@modules/user/dto/UserInput';
import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType('TransactionInput')
export default class TransactionInput extends AbstractInput {
  @Field(() => TransactionStatusEnum, { nullable: true })
  status: TransactionStatusEnum;

  @Field({ nullable: true })
  reference: string;

  @Field({ nullable: true })
  description: string;

  // @Field({ nullable: true })
  isPaid: boolean;

  @Field(() => [UserInput], { nullable: true })
  assigners: UserInput[];

  // @Field(() => [AppointmentInput], { nullable: true })
  // appointments: AppointmentInput[];

  @Field({ nullable: true })
  transactionType: string;

  @Field({ nullable: true })
  location: string;

  @Field({ nullable: true })
  requiredScanDoc?: boolean;

  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAddress?: IAddress;

  @Field({ nullable: true })
  returnShippingNumber?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAccount?: IFedExShippingAccount;

  @Field({ nullable: true })
  notaryOffer?: number;

  @Field(() => [String], { nullable: true })
  signatoryIds?: string[];
}
