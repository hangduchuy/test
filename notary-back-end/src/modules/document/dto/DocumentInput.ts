import FileInput from '@modules/file/dto/FileInput';
import FileEntity from '@modules/file/file.entity';
import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

import { DocumentConstant } from '../../../common/constants';
import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('DocumentInput')
export default class DocumentInput extends AbstractInput {
  @Field(() => DocumentConstant.Type, { nullable: true })
  type?: DocumentConstant.Type;

  @Field(() => DocumentConstant.SubType, { nullable: true })
  subType?: DocumentConstant.SubType;

  @Field(() => DocumentConstant.Status, { nullable: true })
  status?: DocumentConstant.Status;

  @Field(() => GraphQLJSONObject, { nullable: true })
  details?: Record<string, any>;

  @Field({ nullable: true })
  user?: string;

  @Field(() => [FileInput], { nullable: true })
  files?: FileEntity[];

  transaction?: string;
}
