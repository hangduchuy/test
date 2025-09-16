import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class LocationArgs extends AbstractArgs {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  number: string;
}
