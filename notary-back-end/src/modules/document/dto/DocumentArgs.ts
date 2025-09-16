import { ArgsType, Field } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

import { DocumentConstant } from '../../../common/constants';
import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class DocumentArgs extends AbstractArgs {
  @Field(() => DocumentConstant.Type, { nullable: true })
  type: DocumentConstant.Type;

  @Field(() => DocumentConstant.SubType, { nullable: true })
  subType: DocumentConstant.SubType;

  @Field(() => DocumentConstant.Status, { nullable: true })
  status: DocumentConstant.Status;

  @Field(() => GraphQLJSONObject, { nullable: true })
  details?: Record<string, any>;
}
