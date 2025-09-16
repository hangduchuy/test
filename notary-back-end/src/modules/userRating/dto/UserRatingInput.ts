import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export default class UserRatingInput extends AbstractInput {
  @Field()
  appointment: string;

  @Field()
  ratedUser: string;

  @Field({ nullable: true })
  raterUser?: string;

  @Field()
  rating: number;

  @Field({ nullable: true })
  review?: string;
}
