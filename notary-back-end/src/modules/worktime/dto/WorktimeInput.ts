import { Field, InputType } from '@nestjs/graphql';

import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('WorktimeInput')
export default class WorktimeInput extends AbstractInput {
  @Field(() => String, { nullable: true })
  from?: string;

  @Field(() => String, { nullable: true })
  to?: string;

  @Field({ nullable: true, name: 'workday' })
  workday: string;
}
