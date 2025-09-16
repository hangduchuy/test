'use strict';

import type { ActivityLogEnum, LogLevelEnum, LogTypeEnum } from '@common/constants/logger.constant';
import { AbstractDto } from '@common/dto/AbstractDto';

import type LoggerEntity from '../logger.entity';

export default class LoggerDto extends AbstractDto {
  level: LogLevelEnum;

  type: LogTypeEnum;

  details: any;

  transaction: unknown;

  user: unknown;

  activityType: ActivityLogEnum;

  constructor(logger: LoggerEntity) {
    super(logger);
    this.level = logger.level;
    this.type = logger.type;
    this.details = logger.details;
    this.transaction = logger.transaction;
    this.user = logger.user;
    this.activityType = logger.activityType;
  }
}
