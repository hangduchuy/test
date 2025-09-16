import { CompanyRoleType } from '@common/constants/user.constant';
import { IAddress } from '@interfaces/IAddress';
import { ArgsType, Field } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

import { UserConstant } from '../../../common/constants';
import AbstractArgs from '../../../common/dto/AbstractArgs';
import AbstractSort from '../../../common/dto/AbstractSortField';
import UserSortFields from './UserSortFields';

@ArgsType()
export default class UserArgs extends AbstractArgs implements AbstractSort<UserSortFields> {
  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  password?: string;

  @Field(() => UserConstant.RoleType, { nullable: true })
  role?: UserConstant.RoleType;

  @Field(() => UserConstant.StatusType, { nullable: true })
  status?: UserConstant.StatusType;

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

  @Field({ nullable: true })
  paymentDetail?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  paymentAddress?: IAddress;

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

  @Field({ nullable: true })
  order?: UserSortFields;

  @Field({ nullable: true })
  isVerified?: boolean;

  @Field(() => GraphQLJSONObject, { nullable: true })
  userAddress?: IAddress;

  @Field(() => GraphQLJSONObject, { nullable: true })
  docShippingAddress?: IAddress;

  @Field(() => CompanyRoleType, { nullable: true })
  companyRole?: CompanyRoleType;

  @Field(() => [String], { nullable: true })
  locationIds?: string[];

  @Field(() => [String], { nullable: true })
  mainLocationIds?: string[];

  @Field({ nullable: true })
  sortAssignedTransaction?: string;

  @Field({ nullable: true })
  sortAssignedSignatoryTransaction?: string;

  @Field({ nullable: true })
  sortDefaultSignatory?: string;

  @Field({ nullable: true })
  mainLocation?: string;

  @Field({ nullable: true })
  ableScanDoc?: boolean;
}
