import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class UserRatingArgs extends AbstractArgs {
  @Field({ nullable: true })
  ratedUser?: string;

  @Field({ nullable: true })
  appointment?: string;

  @Field({ nullable: true })
  raterUser?: string;

  @Field()
  rating?: number;

  @Field({ nullable: true })
  review?: string;
}
