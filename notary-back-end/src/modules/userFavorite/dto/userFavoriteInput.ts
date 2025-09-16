import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export default class UserFavoriteInput extends AbstractInput {
  @Field({ nullable: true })
  user?: string;

  @Field()
  favoredUser: string;
}
