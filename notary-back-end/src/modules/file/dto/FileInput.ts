import { Field, InputType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('FileInput')
export default class FileInput extends AbstractInput {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  type: string;

  @Field({ nullable: true })
  extension: string;

  @Field({ nullable: true })
  path: string;

  @Field({ nullable: true })
  pipeFrom: string;

  @Field({ nullable: true })
  user: string;

  @Field({ nullable: true })
  document: string;

  @Field(() => GraphQLJSON, { nullable: true })
  details: any;

  @Field({ nullable: true })
  size: number;

  @Field(() => [String], { nullable: true })
  appointmentIds?: string[];
}
