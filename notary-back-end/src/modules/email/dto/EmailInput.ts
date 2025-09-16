import { Field, InputType, Int } from '@nestjs/graphql';

import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('EmailInput')
export default class EmailInput extends AbstractInput {
  @Field({ nullable: true })
  address: string;

  @Field({ nullable: true })
  type: string;

  @Field(() => Int, { nullable: true })
  priority: number;

  @Field({ nullable: true, name: 'user' })
  user: string;
}
