import AbstractInput from '@common/dto/AbstractInput';
import { ITransactionTypeConfigs } from '@interfaces/ITransactionType';
import PriceSettingInput from '@modules/priceSetting/dto/PriceSettingInput';
import { Field, InputType } from '@nestjs/graphql';
import { GraphQLJSONObject } from 'graphql-type-json';

@InputType('TransactionTypeInput')
export default class TransactionTypeInput extends AbstractInput {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field({ nullable: true })
  serviceType: string;

  @Field({ nullable: true })
  company: string;

  @Field(() => PriceSettingInput, { nullable: true })
  defaultPriceInput: PriceSettingInput;

  @Field(() => [PriceSettingInput], { nullable: true })
  userPriceInputs: PriceSettingInput[];

  @Field(() => [PriceSettingInput], { nullable: true })
  companyPriceInputs: PriceSettingInput[];

  @Field(() => GraphQLJSONObject, { nullable: true })
  configs: ITransactionTypeConfigs;
}
