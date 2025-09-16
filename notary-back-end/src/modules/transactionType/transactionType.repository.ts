import { Repository } from 'typeorm';
import { EntityRepository } from 'typeorm/decorator/EntityRepository';

import TransactionTypeEntity from './transactionType.entity';

@EntityRepository(TransactionTypeEntity)
export default class TransactionTypeRepository extends Repository<TransactionTypeEntity> {}
