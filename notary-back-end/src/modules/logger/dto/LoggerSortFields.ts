import { InputType } from '@nestjs/graphql';

import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import LoggerEntity from '../logger.entity';

@InputType()
export default class LoggerSortFields extends DefaultSortFields implements PartialSortFields<LoggerEntity> {}
