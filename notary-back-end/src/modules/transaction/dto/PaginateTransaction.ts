import { Paginated } from '@common/utils';
import { ObjectType } from '@nestjs/graphql';

import TransactionEntity from '../transaction.entity';

@ObjectType()
export class PaginateTransaction extends Paginated(TransactionEntity) {}
