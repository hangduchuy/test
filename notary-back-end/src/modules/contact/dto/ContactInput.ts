import { Field, InputType, Int } from '@nestjs/graphql';

import { ContactConstant } from '../../../common/constants';
import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('ContactInput')
export default class ContactInput extends AbstractInput {
  @Field({ nullable: true })
  number: string;

  @Field({ nullable: true })
  type: string;

  @Field(() => ContactConstant.NumberType, { nullable: true })
  numberType: ContactConstant.NumberType;

  @Field(() => Int, { nullable: true })
  priority: number;

  @Field({ nullable: true, name: 'user' })
  user: string;

  @Field({ nullable: true, name: 'userId' })
  userId: string;
}
