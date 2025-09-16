import AbstractInput from '@common/dto/AbstractInput';
import { IAddress } from '@interfaces/IAddress';
import ServiceTypeInput from '@modules/serviceType/dto/ServiceTypeInput';
import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType('CompanyInput')
export default class CompanyInput extends AbstractInput {
  @Field({ nullable: true })
  name?: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  address?: IAddress;

  @Field({ nullable: true })
  avatar?: string;

  @Field(() => [ServiceTypeInput], { nullable: true })
  serviceTypes?: ServiceTypeInput[];
}
