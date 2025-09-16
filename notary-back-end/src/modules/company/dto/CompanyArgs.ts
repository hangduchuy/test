import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import CompanySortFields from './CompanySortFields';

@ArgsType()
export default class CompanyArgs extends AbstractArgs {
  @Field({ nullable: true })
  name: string;

  @Field({ nullable: true })
  order: CompanySortFields;
}
