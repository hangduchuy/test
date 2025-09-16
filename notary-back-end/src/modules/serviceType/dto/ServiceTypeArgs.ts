import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import ServiceTypeSortFields from './ServiceTypeSortFields';

@ArgsType()
export default class ServiceTypeArgs extends AbstractArgs {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  description: string;

  @Field({ nullable: true })
  transactionType: string;

  @Field({ nullable: true })
  company: string;

  @Field({ nullable: true })
  order?: ServiceTypeSortFields;
}
