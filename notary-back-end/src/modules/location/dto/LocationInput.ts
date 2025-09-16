import AbstractInput from '@common/dto/AbstractInput';
import { IAddress } from '@interfaces/IAddress';
import { IFedExShippingAccount } from '@interfaces/IFedEx';
import UserInput from '@modules/user/dto/UserInput';
import UsersLocationsInput from '@modules/usersLocations/dto/UsersLocationsInput';
import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType('LocationInput')
export default class LocationInput extends AbstractInput {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  number: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  address: IAddress;

  // @Field(() => String, { nullable: true })
  company: string;

  // @Field(() => [UserInput], { nullable: true })
  users: UserInput[];

  @Field(() => [UsersLocationsInput], { nullable: true })
  usersLocations: UsersLocationsInput[];

  @Field(() => GraphQLJSONObject, { nullable: true })
  returnShippingAccount: IFedExShippingAccount;
}
