import { OrderConstant } from '@common/constants';
import { formatSearchRedisForceResetKey, formatSearchRedisLatestCreatedKey } from '@common/utils';
import CompanyEntity from '@modules/company/company.entity';
import { ElasticsearchService } from '@modules/elasticsearch/elasticsearch.service';
import LocationEntity from '@modules/location/location.entity';
import TransactionEntity from '@modules/transaction/transaction.entity';
import { UserEntity } from '@modules/user/user.entity';
import Redis from 'ioredis';
import { MyConfigService } from 'src/myConfigService/myConfig.service';
import { getRepository, MoreThan } from 'typeorm';
const generateRedisKey = (key: string) => ({
  lastCreatedKey: formatSearchRedisLatestCreatedKey(key),
  forceResetKey: formatSearchRedisForceResetKey(key),
});

/**
 *
 * @param auto boolean | only update new name
 * @returns Promise<void>
 */

async function searchSetup(auto = true): Promise<void> {
  const data = [UserEntity, LocationEntity, CompanyEntity, TransactionEntity].map((entityClass) => ({
    entity: entityClass,
    ...generateRedisKey(entityClass.name),
  }));
  const elsService = ElasticsearchService.instance;
  const redisConn = new Redis(MyConfigService.config.redis);
  try {
    for (const subData of data) {
      try {
        let entities: any[] = [];
        const { entity: entityType, lastCreatedKey, forceResetKey } = subData;
        if ((await redisConn.get(forceResetKey)) === 'true') {
          console.log('force reset detected on', entityType.elsIndex);
          await redisConn.del(lastCreatedKey, forceResetKey); // auto turn off force-reset
          await elsService.deleteIndex(entityType);
        }
        await elsService.createIndex(entityType);
        console.info('start setup search suggestion for entity', entityType.name);
        if (auto) {
          console.info('Setting search name (AUTO MODE)');
          const lastTimeCreated = await redisConn.get(lastCreatedKey);
          if (typeof lastTimeCreated !== 'string') {
            console.info('Nothing in els -> add all');
            // get all entities
            entities = await getRepository<any>(entityType).find({
              order: {
                createdAt: OrderConstant.ASC,
              },
            });
          } else {
            // some data in els just add name after lastTimeCreated
            entities = await getRepository<any>(entityType).find({
              where: {
                createdAt: MoreThan(lastTimeCreated),
              },
              order: {
                createdAt: OrderConstant.ASC,
              },
            });
            console.info(`Some data in els -> just add more ${entities.length} record(s)`);
          }
        } else {
          console.info('Setting search name (NON-AUTO MODE)');
          // get all entities
          entities = await getRepository<any>(entityType).find({
            order: {
              createdAt: OrderConstant.ASC,
            },
          });
        }
        // add entity records to els
        if (entities.length > 0) {
          for (const entity of entities) {
            try {
              await elsService.createDoc(entityType, entity, { lastCreatedKey, ignoreUpdate: true });
            } catch (err) {
              console.error(err);
            }
            await redisConn.set(lastCreatedKey, entity.createdAt.toISOString()); // update entity
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    redisConn.disconnect();
  }
}

export default searchSetup;
