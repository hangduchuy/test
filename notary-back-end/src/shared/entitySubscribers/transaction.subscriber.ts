import { formatSearchRedisLatestCreatedKey } from '@common/utils';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';

@EventSubscriber()
export default class TransactionSubscriber implements EntitySubscriberInterface<TransactionEntity> {
  constructor(private readonly elsService: ElasticsearchService) {}

  listenTo(): typeof TransactionEntity {
    return TransactionEntity;
  }

  async afterInsert(event: InsertEvent<TransactionEntity>): Promise<void> {
    try {
      await this.elsService.createDoc<TransactionEntity, TransactionEntity>(TransactionEntity, event.entity, {
        lastCreatedKey: formatSearchRedisLatestCreatedKey('transaction'),
      });
    } catch (err) {
      console.error(err);
    }
  }

  async afterUpdate(event: UpdateEvent<TransactionEntity>): Promise<void> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    if (event.queryRunner.data?.action === 'soft-delete') {
      try {
        await this.elsService.deleteDoc(TransactionEntity, event.entity);
      } catch (err) {
        console.error(err);
      }
    } else if (event.queryRunner.data?.action === 'soft-recover') {
      try {
        await this.elsService.createDoc<TransactionEntity, TransactionEntity>(TransactionEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('transaction'),
        });
      } catch (err) {
        console.error(err);
      }
    } else if (event.entity) {
      try {
        await this.elsService.createDoc<TransactionEntity, TransactionEntity>(TransactionEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('transaction'),
        });
      } catch (err) {
        console.error(err);
      }
    }
  }
}
