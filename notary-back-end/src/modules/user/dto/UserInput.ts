import { CompanyRoleType } from '@common/constants/user.constant';
import { IAddress } from '@interfaces/IAddress';
import { IEmailDisable } from '@interfaces/ISparkPost';
import CompanyInput from '@modules/company/dto/CompanyInput';
import ContactInput from '@modules/contact/dto/ContactInput';
import EmailInput from '@modules/email/dto/EmailInput';
import ServiceTypeInput from '@modules/serviceType/dto/ServiceTypeInput';
import { Field, InputType } from '@nestjs/graphql';
import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';

import { UserConstant } from '../../../common/constants';
import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('UserInput')
export default class UserInput extends AbstractInput {
  @Field({ nullable: true })
  email: string;

  @Field({ nullable: true })
  password: string;

  @Field(() => UserConstant.RoleType, { nullable: true })
  role: UserConstant.RoleType;

  @Field(() => UserConstant.StatusType, { nullable: true })
  status: UserConstant.StatusType;

  @Field({ nullable: true })
  firstName: string;

  @Field({ nullable: true })
  lastName: string;

  @Field({ nullable: true })
  avatar: string;

  @Field({ nullable: true })
  availabilityTimezone: string;

  @Field(() => CompanyInput, { nullable: true })
  company?: CompanyInput;

  @Field(() => CompanyRoleType, { nullable: true })
  companyRole?: CompanyRoleType;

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

  @Field({ nullable: true })
  paymentDetail?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  paymentAddress?: IAddress & { mailedCheck?: string; payableName?: string };

  @Field({ nullable: true })
  notaryCommissionLicense?: string;

  @Field({ nullable: true })
  backgroundCheckReport?: string;

  @Field({ nullable: true })
  certifications?: string;

  @Field({ nullable: true })
  taxInformation?: string;

  @Field({ nullable: true })
  insurancePolicies?: string;

  @Field({ nullable: true })
  shippingAddress?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  userAddress: IAddress;

  @Field(() => GraphQLJSONObject, { nullable: true })
  docShippingAddress: IAddress;

  @Field(() => GraphQLJSON, { nullable: true })
  coordinate: number[];

  @Field(() => [ContactInput], { nullable: true })
  contactInputs: ContactInput[];

  @Field(() => [EmailInput], { nullable: true })
  emailInputs: EmailInput[];

  @Field(() => Boolean, { nullable: true, name: 'forceUpdate' })
  forceUpdate: boolean;

  backupStatus: UserConstant.StatusType;

  @Field(() => GraphQLJSON, { nullable: true })
  emailDisable?: IEmailDisable;

  @Field({ nullable: true })
  mainLocation?: string;

  @Field({ nullable: true })
  ableScanDoc?: boolean;

  @Field(() => [ServiceTypeInput], { nullable: true })
  notaryServiceTypes: ServiceTypeInput[];

  @Field({ nullable: true })
  maximumDistance?: number;
}
