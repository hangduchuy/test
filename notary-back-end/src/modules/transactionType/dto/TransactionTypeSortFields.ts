import { InputType } from '@nestjs/graphql';

import { DefaultSortFields } from '../../../common/dto/AbstractSortField';
import { PartialSortFields } from '../../../common/types';
import TransactionTypeEntity from '../transactionType.entity';

@InputType()
export default class TransactionTypeSortFields
  extends DefaultSortFields
  implements PartialSortFields<TransactionTypeEntity> {}
