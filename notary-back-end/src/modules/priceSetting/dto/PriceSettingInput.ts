import AbstractInput from '@common/dto/AbstractInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('PriceSettingInput')
export default class PriceSettingInput extends AbstractInput {
  @Field({ nullable: true })
  priceInPerson: number;

  @Field({ nullable: true })
  priceRON: number;

  @Field({ nullable: true })
  clientInPersonFee: number;

  @Field({ nullable: true })
  clientRONFee: number;

  @Field({ nullable: true })
  notaryGetInPerson: number;

  @Field({ nullable: true })
  notaryGetRON: number;

  @Field({ nullable: true })
  notary: string;

  @Field({ nullable: true })
  company: string;

  @Field({ nullable: true })
  transactionType: string;

  @Field({ nullable: true })
  notaryFeePercentage: number;
}
