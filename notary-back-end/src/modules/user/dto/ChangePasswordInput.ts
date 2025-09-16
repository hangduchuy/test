import { Field, InputType } from '@nestjs/graphql';

@InputType('ChangePasswordInput')
export default class ChangePasswordInput {
  @Field()
  oldPassword: string;

  @Field()
  newPassword: string;
}
