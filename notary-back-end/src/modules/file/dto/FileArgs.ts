import { ArgsType, Field } from '@nestjs/graphql';

import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class FileArgs extends AbstractArgs {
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
}
