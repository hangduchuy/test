import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class UserGroupArgs extends AbstractArgs {
  @Field({ nullable: true })
  name?: string;
}
