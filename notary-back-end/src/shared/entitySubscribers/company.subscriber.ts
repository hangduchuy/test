import { formatSearchRedisLatestCreatedKey } from '@common/utils';
import CompanyEntity from '@modules/company/company.entity';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';

@EventSubscriber()
export default class CompanySubscriber implements EntitySubscriberInterface<CompanyEntity> {
  constructor(private readonly elsService: ElasticsearchService) {}

  listenTo(): typeof CompanyEntity {
    return CompanyEntity;
  }

  async afterInsert(event: InsertEvent<CompanyEntity>): Promise<void> {
    try {
      await this.elsService.createDoc<CompanyEntity, CompanyEntity>(CompanyEntity, event.entity, {
        lastCreatedKey: formatSearchRedisLatestCreatedKey('company'),
      });
    } catch (err) {
      console.error(err);
    }
  }

  async afterUpdate(event: UpdateEvent<CompanyEntity>): Promise<void> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    if (event.queryRunner.data?.action === 'soft-delete') {
      try {
        await this.elsService.deleteDoc(CompanyEntity, event.entity);
      } catch (err) {
        console.error(err);
      }
    } else if (event.queryRunner.data?.action === 'soft-recover') {
      try {
        await this.elsService.createDoc<CompanyEntity, CompanyEntity>(CompanyEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('company'),
        });
      } catch (err) {
        console.error(err);
      }
    } else if (event.entity) {
      try {
        await this.elsService.createDoc<CompanyEntity, CompanyEntity>(CompanyEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('company'),
        });
      } catch (err) {
        console.error(err);
      }
    }
  }
}
