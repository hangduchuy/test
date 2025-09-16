import { ActivityLogEnum } from '@common/constants/logger.constant';
import AbstractArgs from '@common/dto/AbstractArgs';
import { ArgsType, Field } from '@nestjs/graphql';

import LoggerSortFields from './LoggerSortFields';

@ArgsType()
export default class LoggerArgs extends AbstractArgs {
  @Field({ nullable: true })
  transaction: string;

  @Field({ nullable: true })
  user: string;

  @Field({ nullable: true })
  order: LoggerSortFields;

  @Field(() => ActivityLogEnum, { nullable: true })
  activityType: ActivityLogEnum;
}
