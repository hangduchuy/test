import { ArgsType, Field } from '@nestjs/graphql';

import { WorkdayConstant } from '../../../common/constants';
import AbstractArgs from '../../../common/dto/AbstractArgs';

@ArgsType()
export default class WorkdayArgs extends AbstractArgs {
  @Field(() => WorkdayConstant.DATENAME, { nullable: true })
  day?: WorkdayConstant.DATENAME;

  @Field(() => Boolean, { nullable: true })
  availability?: boolean;
}
