import { formatSearchRedisLatestCreatedKey } from '@common/utils';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import LocationEntity from '@modules/location/location.entity';
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';

@EventSubscriber()
export default class LocationSubscriber implements EntitySubscriberInterface<LocationEntity> {
  constructor(private readonly elsService: ElasticsearchService) {}

  listenTo(): typeof LocationEntity {
    return LocationEntity;
  }

  async afterInsert(event: InsertEvent<LocationEntity>): Promise<void> {
    try {
      await this.elsService.createDoc<LocationEntity, LocationEntity>(LocationEntity, event.entity, {
        lastCreatedKey: formatSearchRedisLatestCreatedKey('location'),
      });
    } catch (err) {
      console.error(err);
    }
  }

  async afterUpdate(event: UpdateEvent<LocationEntity>): Promise<void> {
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    if (event.queryRunner.data?.action === 'soft-delete') {
      try {
        await this.elsService.deleteDoc(LocationEntity, event.entity);
      } catch (err) {
        console.error(err);
      }
    } else if (event.queryRunner.data?.action === 'soft-recover') {
      try {
        await this.elsService.createDoc<LocationEntity, LocationEntity>(LocationEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('location'),
        });
      } catch (err) {
        console.error(err);
      }
    } else if (event.entity) {
      try {
        await this.elsService.createDoc<LocationEntity, LocationEntity>(LocationEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('location'),
        });
      } catch (err) {
        console.error(err);
      }
    }
  }
}
