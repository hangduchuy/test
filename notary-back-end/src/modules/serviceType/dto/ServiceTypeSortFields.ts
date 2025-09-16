import { InputType } from '@nestjs/graphql';

import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import ServiceTypeEntity from '../serviceType.entity';

@InputType()
export default class ServiceTypeSortFields extends DefaultSortFields implements PartialSortFields<ServiceTypeEntity> {}
