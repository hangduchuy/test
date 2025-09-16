import { ReviewStatusEnum } from '@common/constants/userReview.constant';
import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType, registerEnumType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

registerEnumType(ReviewStatusEnum, { name: 'ReviewStatusEnumType' });

@InputType()
export default class UserReviewInput extends AbstractInput {
  @Field(() => ReviewStatusEnum)
  status: ReviewStatusEnum;

  @Field()
  user: string;

  @Field(() => GraphQLJSONObject, { nullable: true })
  details?: string;
}
