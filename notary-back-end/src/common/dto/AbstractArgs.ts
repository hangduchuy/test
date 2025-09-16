import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default abstract class AbstractArgs {
  @Field({ nullable: true })
  id?: string;

  @Field({ nullable: true })
  createdAt?: Date;

  @Field({ nullable: true })
  updatedAt?: Date;
}
