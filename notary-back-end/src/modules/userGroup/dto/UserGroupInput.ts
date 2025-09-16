import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('UserGroupInput')
export default class UserGroupInput extends AbstractInput {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  user: string;

  @Field({ nullable: true })
  group: string;
}
