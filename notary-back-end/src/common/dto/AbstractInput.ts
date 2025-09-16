import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';

@InputType({ isAbstract: true })
export default abstract class AbstractInput {
  @Field({ nullable: true })
  id: string;

  @Field(() => GraphQLISODateTime, { nullable: true })
  createdAt: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  updatedAt: Date;
}
