import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

@ArgsType()
export default class PriceArgs extends AbstractArgs {
  @Field({ nullable: true })
  transaction: string;

  @Field({ nullable: true })
  appointment: string;
}
