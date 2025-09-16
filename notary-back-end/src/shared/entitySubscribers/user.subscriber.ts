import { WorkdayConstant } from '@common/constants';
import { RoleType } from '@common/constants/user.constant';
import { formatSearchRedisLatestCreatedKey } from '@common/utils/search.util';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import TokenEntity from '@modules/token/token.entity';
import { UserEntity } from '@modules/user/user.entity';
import WorkdayEntity from '@modules/workday/workday.entity';
import { UtilsService } from '@providers/utils.service';
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';

@EventSubscriber()
export default class UserSubscriber implements EntitySubscriberInterface<UserEntity> {
  constructor(private readonly elsService: ElasticsearchService) {}

  listenTo(): typeof UserEntity {
    return UserEntity;
  }

  beforeInsert(event: InsertEvent<UserEntity>): void {
    if (event.entity.password) {
      event.entity.password = UtilsService.generateHash(event.entity.password);
    }

    if (event.entity.email) {
      event.entity.email = event.entity.email.toLowerCase();
    }
  }

  beforeUpdate(event: UpdateEvent<UserEntity>): void {
    if (
      event.updatedColumns.some((col) => col.propertyName === 'password') &&
      event.entity?.password !== event.databaseEntity?.password
    ) {
      event.entity.password = UtilsService.generateHash(event.entity.password);
    }
  }

  async afterInsert(event: InsertEvent<UserEntity>): Promise<void> {
    if (event.entity.role === RoleType.NOTARY) {
      void event.manager.getRepository<WorkdayEntity>('workdays').save(
        Object.keys(WorkdayConstant.DATEVALUE).map((day: WorkdayConstant.DATENAME) => ({
          day,
          availability: false,
          user: event.entity.id,
        })),
      );
    }
    try {
      await this.elsService.createDoc<UserEntity, UserEntity>(UserEntity, event.entity, {
        lastCreatedKey: formatSearchRedisLatestCreatedKey('user'),
      });
    } catch (err) {
      console.error(err);
    }
  }

  async afterUpdate(event: UpdateEvent<UserEntity>): Promise<void> {
    if (event.updatedColumns.some((col) => col.propertyName === 'password')) {
      void event.manager.getRepository<TokenEntity>('tokens').update({ user: event.entity.id }, { expired: true });
    }
    // TODO: wait typeorm update new version & replace these cases
    // ref this PR: https://github.com/typeorm/typeorm/pull/8403/commits/e1ff1c4467f0faa0449e07c4efa217385fef5b31
    if (event.queryRunner.data?.action === 'soft-delete') {
      try {
        await this.elsService.deleteDoc(UserEntity, event.entity);
      } catch (err) {
        console.error(err);
      }
    } else if (event.queryRunner.data?.action === 'soft-recover') {
      try {
        await this.elsService.createDoc<UserEntity, UserEntity>(UserEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('user'),
        });
      } catch (err) {
        console.error(err);
      }
    } else if (event.entity) {
      try {
        await this.elsService.createDoc<UserEntity, UserEntity>(UserEntity, event.entity, {
          lastCreatedKey: formatSearchRedisLatestCreatedKey('user'),
        });
      } catch (err) {
        console.error(err);
      }
    }
  }
}
