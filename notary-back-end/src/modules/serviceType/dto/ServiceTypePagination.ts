import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import ServiceTypeEntity from '../serviceType.entity';

@ObjectType()
export class ServiceTypePagination extends Paginated(ServiceTypeEntity) {}
