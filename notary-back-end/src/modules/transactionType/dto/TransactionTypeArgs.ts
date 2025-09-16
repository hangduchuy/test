import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import TransactionTypeSortFields from './TransactionTypeSortFields';

@ArgsType()
export default class TransactionTypeArgs extends AbstractArgs {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field({ nullable: true })
  order?: TransactionTypeSortFields;
}
