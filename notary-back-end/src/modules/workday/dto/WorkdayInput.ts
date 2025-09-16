import { Field, InputType } from '@nestjs/graphql';

import { WorkdayConstant } from '../../../common/constants';
import AbstractInput from '../../../common/dto/AbstractInput';

@InputType('WorkdayInput')
export default class WorkdayInput extends AbstractInput {
  @Field(() => WorkdayConstant.DATENAME, { nullable: true })
  day?: WorkdayConstant.DATENAME;

  @Field(() => Boolean, { nullable: true })
  availability?: boolean;

  @Field({ nullable: true, name: 'user' })
  userId?: string;
}
