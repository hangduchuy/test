import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import CompanyEntity from '../company.entity';

@ObjectType()
export class CompanyPagination extends Paginated(CompanyEntity) {}
