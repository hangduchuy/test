import { ArgsType, Field } from '@nestjs/graphql';

import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class WorktimeArgs extends AbstractArgs {
  @Field(() => String, { nullable: true })
  from?: string;

  @Field(() => String, { nullable: true })
  to?: string;
}
