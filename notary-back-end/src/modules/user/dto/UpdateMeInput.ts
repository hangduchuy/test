import { IAddress } from '@interfaces/IAddress';
import { IEmailDisable } from '@interfaces/ISparkPost';
import ContactInput from '@modules/contact/dto/ContactInput';
import EmailInput from '@modules/email/dto/EmailInput';
import { Field, InputType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@InputType('UpdateMeInput')
export default class UpdateMeInput {
  @Field({ nullable: true })
  firstName?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field({ nullable: true })
  address1?: string;

  @Field({ nullable: true })
  address2?: string;

  @Field({ nullable: true })
  city?: string;

  @Field({ nullable: true })
  zip?: string;

  @Field({ nullable: true })
  state?: string;

  @Field(() => [EmailInput], { nullable: true })
  otherEmails?: EmailInput[];

  @Field(() => [ContactInput], { nullable: true })
  contacts?: ContactInput[];

  @Field({ nullable: true })
  companyName?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  emailDisable?: IEmailDisable;

  @Field(() => GraphQLJSON, { nullable: true })
  paymentAddress: IAddress;

  @Field(() => GraphQLJSON, { nullable: true })
  docShippingAddress: IAddress;

  @Field({ nullable: true })
  ableScanDoc?: boolean;
}
