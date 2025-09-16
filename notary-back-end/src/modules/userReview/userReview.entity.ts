import { AbstractEntity } from '@common/abstract.entity';
import { ReviewStatusEnum } from '@common/constants/userReview.constant';
import { UserEntity } from '@modules/user/user.entity';
import { Field, ObjectType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';
import { Column, Entity, ManyToOne } from 'typeorm';

@Entity({ name: 'user_reviews' })
@ObjectType('UserReview')
export default class UserReviewEntity extends AbstractEntity {
  @Column({ type: 'jsonb', nullable: true })
  @Field(() => GraphQLJSONObject, { nullable: true })
  details: string;

  @Field(() => UserEntity)
  @ManyToOne(() => UserEntity)
  user: string;

  @Column({
    type: 'enum',
    enum: ReviewStatusEnum,
    default: ReviewStatusEnum.OPEN,
    enumName: 'review_status_enum',
  })
  @Field(() => ReviewStatusEnum)
  status: ReviewStatusEnum;

  @ManyToOne(() => UserEntity)
  createdBy: string;
}
