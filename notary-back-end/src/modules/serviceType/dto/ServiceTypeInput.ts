import AbstractInput from '@common/dto/AbstractInput';
import PriceSettingInput from '@modules/priceSetting/dto/PriceSettingInput';
import { Field, InputType } from '@nestjs/graphql';

@InputType('ServiceTypeInput')
export default class ServiceTypeInput extends AbstractInput {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field(() => PriceSettingInput, { nullable: true })
  defaultPriceInput: PriceSettingInput;
}
