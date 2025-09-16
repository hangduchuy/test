import { ArgsType, Field, Int } from '@nestjs/graphql';

import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class EmailArgs extends AbstractArgs {
  @Field({ nullable: true })
  address: string;

  @Field({ nullable: true })
  type: string;

  @Field(() => Int, { nullable: true })
  priority: number;
}
