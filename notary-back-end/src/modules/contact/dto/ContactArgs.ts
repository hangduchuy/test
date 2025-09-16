import { ArgsType, Field, Int } from '@nestjs/graphql';

import { ContactConstant } from '../../../common/constants';
import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class ContactArgs extends AbstractArgs {
  @Field({ nullable: true })
  number: string;

  @Field({ nullable: true })
  type: string;

  @Field(() => ContactConstant.NumberType, { nullable: true })
  numberType: ContactConstant.NumberType;

  @Field(() => Int, { nullable: true })
  priority: number;
}
