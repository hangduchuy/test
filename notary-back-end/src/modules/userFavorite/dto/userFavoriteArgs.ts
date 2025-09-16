import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class UserFavoriteArgs extends AbstractArgs {
  @Field({ nullable: true })
  user?: string;

  @Field({ nullable: true })
  favoredUser?: string;
}
