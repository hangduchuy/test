import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('PriceInput')
export default class PriceInput extends AbstractInput {
  @Field({ nullable: true })
  transaction: string;

  @Field({ nullable: true })
  appointment: string;

  @Field({ nullable: true })
  notaryInPersonOffer: number;

  @Field({ nullable: true })
  notaryRONOffer: number;

  @Field({ nullable: true })
  systemInPersonFee: number;

  @Field({ nullable: true })
  systemRONFee: number;

  @Field({ nullable: true })
  notaryFeePercentage: number;
}
